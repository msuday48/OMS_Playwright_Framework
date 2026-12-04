import fs from 'node:fs';
import path from 'node:path';
import type { Page, Request, Response } from '@playwright/test';

type LeafShape =
    | { type: 'string'; redacted: true }
    | { type: 'number' }
    | { type: 'boolean' }
    | { type: 'null' }
    | { type: 'unknown' };

export type ValueShape =
    | LeafShape
    | { type: 'object'; properties: Record<string, ValueShape> }
    | { type: 'array'; itemCount: number; items: ValueShape | null };

export interface SanitizedUrl {
    origin: string;
    path: string;
    queryParameterNames: string[];
    sameOriginAsApp: boolean;
}

export interface DiscoveredRequestRecord {
    sequence: number;
    timestamp: string;
    method: string;
    url: SanitizedUrl;
    resourceType: string;
    classification: 'document-navigation' | 'json-api' | 'graphql' | 'non-json-xhr-fetch' | 'failed';
    requestContentType: string | null;
    requestBodyShape: ValueShape | null;
    response: {
        status: number;
        contentType: string | null;
        jsonShape: ValueShape | null;
    } | null;
    failure: {
        errorText: string;
    } | null;
}

export interface ApiDiscoveryReport {
    generatedAt: string;
    appOrigin: string;
    records: DiscoveredRequestRecord[];
}

export interface ApiDiscoveryOptions {
    appUrl: string;
}

const RECORDED_RESOURCE_TYPES = new Set(['xhr', 'fetch', 'document']);
const MAX_SHAPE_DEPTH = 6;
const MAX_OBJECT_KEYS = 60;

export class ApiDiscovery {
    private readonly page: Page;
    private readonly appOrigin: string;
    private readonly records: DiscoveredRequestRecord[] = [];
    private readonly requestRecords = new Map<Request, DiscoveredRequestRecord>();
    private readonly attachedPages = new Set<Page>();
    private readonly cleanups: Array<() => void> = [];
    private readonly pendingResponses: Array<Promise<void>> = [];
    private sequence = 0;
    private running = false;

    constructor(page: Page, options: ApiDiscoveryOptions) {
        this.page = page;
        this.appOrigin = new URL(options.appUrl).origin;
    }

    public start(): void {
        if (this.running) {
            return;
        }

        this.running = true;
        this.attachPage(this.page);

        this.page.context().on('page', this.onNewPage);
        this.cleanups.push(() => {
            this.page.context().off('page', this.onNewPage);
        });
    }

    public async finish(outputFilePath: string): Promise<void> {
        if (!this.running) {
            return;
        }

        await Promise.all(this.pendingResponses);

        for (const cleanup of this.cleanups.reverse()) {
            cleanup();
        }
        this.cleanups.length = 0;
        this.attachedPages.clear();
        this.requestRecords.clear();
        this.running = false;

        const report: ApiDiscoveryReport = {
            generatedAt: new Date().toISOString(),
            appOrigin: this.appOrigin,
            records: this.records,
        };

        fs.mkdirSync(path.dirname(outputFilePath), { recursive: true });
        fs.writeFileSync(outputFilePath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    }

    private readonly onNewPage = (newPage: Page): void => {
        this.attachPage(newPage);
    };

    private readonly onRequest = (request: Request): void => {
        const resourceType = request.resourceType();

        if (!RECORDED_RESOURCE_TYPES.has(resourceType)) {
            return;
        }

        const rawUrl = request.url();

        if (rawUrl.startsWith('data:') || rawUrl.startsWith('blob:')) {
            return;
        }

        const sanitizedUrl = this.sanitizeUrl(rawUrl);
        const requestContentType = this.headerValue(request.headers(), 'content-type');

        const record: DiscoveredRequestRecord = {
            sequence: ++this.sequence,
            timestamp: new Date().toISOString(),
            method: request.method(),
            url: sanitizedUrl,
            resourceType,
            classification: resourceType === 'document'
                ? 'document-navigation'
                : sanitizedUrl.path.toLowerCase().includes('/graphql')
                    ? 'graphql'
                    : 'non-json-xhr-fetch',
            requestContentType,
            requestBodyShape: this.shapeFromText(request.postData(), requestContentType),
            response: null,
            failure: null,
        };

        this.records.push(record);
        this.requestRecords.set(request, record);
    };

    private readonly onResponse = (response: Response): void => {
        const record = this.requestRecords.get(response.request());

        if (!record) {
            return;
        }

        const contentType = this.headerValue(response.headers(), 'content-type');
        const jsonShape = contentType?.toLowerCase().includes('json')
            ? this.shapeFromText(null, contentType, response)
            : null;

        if (
            record.classification !== 'document-navigation' &&
            record.classification !== 'failed' &&
            record.classification !== 'graphql'
        ) {
            record.classification = jsonShape ? 'json-api' : 'non-json-xhr-fetch';
        }

        record.response = {
            status: response.status(),
            contentType,
            jsonShape,
        };
    };

    private readonly onRequestFailed = (request: Request): void => {
        const record = this.requestRecords.get(request);

        if (!record) {
            return;
        }

        record.classification = 'failed';
        record.failure = {
            errorText: request.failure()?.errorText ?? 'unknown failure',
        };
    };

    private attachPage(page: Page): void {
        if (this.attachedPages.has(page)) {
            return;
        }

        this.attachedPages.add(page);
        page.on('request', this.onRequest);
        page.on('response', this.onResponse);
        page.on('requestfailed', this.onRequestFailed);

        this.cleanups.push(() => {
            page.off('request', this.onRequest);
            page.off('response', this.onResponse);
            page.off('requestfailed', this.onRequestFailed);
            this.attachedPages.delete(page);
        });
    }

    private sanitizeUrl(rawUrl: string): SanitizedUrl {
        const parsed = new URL(rawUrl);

        return {
            origin: parsed.origin,
            path: this.sanitizePath(parsed.pathname),
            queryParameterNames: Array.from(parsed.searchParams.keys()),
            sameOriginAsApp: parsed.origin === this.appOrigin,
        };
    }

    private sanitizePath(pathname: string): string {
        const segments = pathname.split('/').filter(Boolean).map((segment) => {
            if (segment.includes('@')) {
                return '{email}';
            }

            if (/^\d+$/.test(segment)) {
                return '{id}';
            }

            if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(segment)) {
                return '{id}';
            }

            if (/^[a-z0-9_-]{12,}$/i.test(segment) && /\d/.test(segment) && /[a-z]/i.test(segment)) {
                return '{id}';
            }

            return segment;
        });

        return `/${segments.join('/')}`;
    }

    private headerValue(headers: Record<string, string>, name: string): string | null {
        return headers[name] ?? headers[name.toLowerCase()] ?? null;
    }

    private shapeFromText(
        raw: string | null,
        contentType: string | null,
        response?: Response,
    ): ValueShape | null {
        if (!contentType?.toLowerCase().includes('json')) {
            return raw ? { type: 'string', redacted: true } : null;
        }

        if (!raw && !response) {
            return null;
        }

        const pending = (async (): Promise<void> => {
            try {
                const payload: unknown = response ? await response.json() : JSON.parse(raw ?? 'null');
                const record = response ? this.requestRecords.get(response.request()) : null;

                if (record?.response) {
                    record.response.jsonShape = this.shapeOf(payload);
                }
            } catch {
                const record = response ? this.requestRecords.get(response.request()) : null;

                if (record?.response) {
                    record.response.jsonShape = { type: 'string', redacted: true };
                }
            }
        })();

        if (response) {
            this.pendingResponses.push(pending);
            const placeholder: ValueShape = { type: 'string', redacted: true };

            return placeholder;
        }

        try {
            return this.shapeOf(JSON.parse(raw ?? 'null'));
        } catch {
            return { type: 'string', redacted: true };
        }
    }

    private shapeOf(value: unknown, depth = 0): ValueShape {
        if (depth >= MAX_SHAPE_DEPTH) {
            return { type: 'unknown' };
        }

        if (value === null) {
            return { type: 'null' };
        }

        if (Array.isArray(value)) {
            return {
                type: 'array',
                itemCount: value.length,
                items: value.length > 0 ? this.shapeOf(value[0], depth + 1) : null,
            };
        }

        if (typeof value === 'string') {
            return { type: 'string', redacted: true };
        }

        if (typeof value === 'number') {
            return { type: 'number' };
        }

        if (typeof value === 'boolean') {
            return { type: 'boolean' };
        }

        if (typeof value !== 'object') {
            return { type: 'unknown' };
        }

        const properties: Record<string, ValueShape> = {};
        const entries = Object.entries(value as Record<string, unknown>).slice(0, MAX_OBJECT_KEYS);

        for (const [key, child] of entries) {
            properties[key] = this.shapeOf(child, depth + 1);
        }

        return { type: 'object', properties };
    }
}
