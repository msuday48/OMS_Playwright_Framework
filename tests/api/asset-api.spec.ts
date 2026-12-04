import path from 'node:path';
import { readFile } from 'node:fs/promises';
import type { APIActionUtils } from '../../utils/actions/APIActionUtils';
import type { FileUtility } from '../../utils/FileUtility';
import { EnvUtility } from '../../utils/envUtility';
import { JsonSchemaValidator } from '../../utils/JsonSchemaValidator';
import { Routes, replaceRouteParams } from '../../api/endpoints/routes';
import { test, expect } from '../../fixtures/apiFixture';

interface AssetReference {
    id: string;
}

interface AssetTemplate extends AssetReference {
    assetTemplateCategory: AssetReference;
}

interface AssetDocumentType extends AssetReference {
    name?: string;
}

interface AssetFileType {
    id?: string;
    active?: boolean;
    caption?: string;
    name: string;
    imageLocation?: string;
    pdfLocation?: string;
    included?: boolean;
    orderNo?: number;
    skipPrint?: boolean;
    [key: string]: unknown;
}

interface AssetDocument {
    documentType: AssetDocumentType;
    fileType: AssetFileType;
}

interface AssetPayload {
    active: boolean;
    assetTemplate: AssetTemplate;
    location: AssetReference;
    assignedTo: AssetReference;
    status: AssetReference;
    description: string;
    legacyAssetNumber: string;
    manufacturer: string;
    model: string;
    serialNumber: string;
    supplier: string;
    purchaseCost: string;
    replacementCost: string;
    currentValue: string;
    acquisitionDate: string;
    accessories: string;
    documents: AssetDocument[];
}

interface UpdateAssetPayload extends AssetPayload {
    id: string;
    assetNumber: string;
}

interface AssetResponse extends UpdateAssetPayload {
    [key: string]: unknown;
}

interface AssetEnvironment {
    baseUrl: string;
    bearerToken: string;
    env: EnvUtility;
}

const SCHEMA_DIR = path.resolve(__dirname, '..', '..', 'api', 'schemas');
const IMAGE_FILE_NAME = 'img.png';
const IMAGE_MIME_TYPE = 'image/png';
const ASSET_STATUS_ID = '674874d17f61c14888d9e0c6';
const INACTIVE_STATUS_ID = ASSET_STATUS_ID;
const validator = new JsonSchemaValidator();

let createdAssetId: string | undefined;
let createdAsset: AssetResponse | undefined;

const buildCreatePayload = (): AssetPayload => ({
    active: true,
    assetTemplate: {
        id: '674874dce3c1be20b5e9b4e8',
        assetTemplateCategory: {
            id: '674874d17f61c14888d9e082',
        },
    },
    location: {
        id: '674874d17f61c14888d9e0b7',
    },
    assignedTo: {
        id: '66e779e636151507b780139e',
    },
    status: {
        id: ASSET_STATUS_ID,
    },
    description: 'Repair',
    legacyAssetNumber: '1234#',
    manufacturer: 'Ndt testers',
    model: '12',
    serialNumber: '9874512368',
    supplier: 'Oms engineering',
    purchaseCost: '455.00',
    replacementCost: '452.00',
    currentValue: 'Not applicable',
    acquisitionDate: '2026-11-24T18:30:00.000Z',
    accessories: 'Spares',
    documents: [
        {
            documentType: {
                id: '6a68b0bf8978fa21822b1ffd',
                name: 'Photo copy',
            },
            fileType: {
                active: false,
                caption: IMAGE_FILE_NAME,
                name: IMAGE_FILE_NAME,
            },
        },
    ],
});

const buildHeaders = (bearerToken: string, json = false): Record<string, string> => {
    const headers: Record<string, string> = {
        Accept: 'application/json, text/plain, */*',
        Authorization: bearerToken.toLowerCase().startsWith('bearer ')
            ? bearerToken
            : `Bearer ${bearerToken}`,
    };

    if (json) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
};

const readAssetEnvironment = async (fileUtils: FileUtility): Promise<AssetEnvironment> => {
    const env = new EnvUtility(fileUtils);
    const baseUrl = (await env.requiredEnvValue('url_local')).replace(/\/+$/, '');
    const bearerToken = await env.requiredEnvValue('OMS_API_TOKEN');
    return { baseUrl, bearerToken, env };
};

const resolveAssetId = async (env: EnvUtility): Promise<string> => {
    if (createdAssetId) return createdAssetId;

    const configuredAssetId = await env.getEnvValue('ASSET_ID');
    if (!configuredAssetId) {
        throw new Error('Asset ID prerequisite missing. Run Asset Create first or set ASSET_ID in .env.');
    }

    return configuredAssetId;
};

const validateSchema = (payload: unknown, schemaFileName: string): void => {
    validator.validate(payload, path.join(SCHEMA_DIR, schemaFileName));
};

const readImageBuffer = async (fileUtils: FileUtility): Promise<Buffer> => {
    return readFile(path.resolve(fileUtils.getTestDataPath(), IMAGE_FILE_NAME));
};

const extractAssetId = (responseText: string, baseUrl: string): string => {
    const normalized = responseText.trim().replace(/^"|"$/g, '');
    let parsedUrl: URL;

    try {
        parsedUrl = new URL(normalized);
    } catch {
        throw new Error(`Asset create response is not a valid URL: ${normalized}`);
    }

    if (parsedUrl.origin !== new URL(baseUrl).origin) {
        throw new Error(`Asset create response URL origin does not match url_local: ${normalized}`);
    }

    const match = normalized.match(/([0-9a-f]{24})\/?$/i);
    if (!match) {
        throw new Error(`Asset create response URL does not end with a 24-character hexadecimal Asset ID: ${normalized}`);
    }

    return match[1];
};

const fetchAssetById = async (
    apiActions: APIActionUtils,
    baseUrl: string,
    bearerToken: string,
    assetId: string,
) => {
    const route = replaceRouteParams(Routes.ASSET_GET_BY_ID, { assetId });
    return apiActions.get(`${baseUrl}${route}`, { headers: buildHeaders(bearerToken) });
};

const buildUpdatePayload = (
    asset: AssetResponse,
    assetId: string,
    statusId: string,
): UpdateAssetPayload => {
    const createPayload = buildCreatePayload();

    return {
        ...createPayload,
        id: assetId,
        active: typeof asset.active === 'boolean' ? asset.active : true,
        assetNumber: asset.assetNumber,
        status: { id: statusId },
        description: asset.description ?? createPayload.description,
        legacyAssetNumber: asset.legacyAssetNumber ?? createPayload.legacyAssetNumber,
        manufacturer: asset.manufacturer ?? createPayload.manufacturer,
        model: asset.model ?? createPayload.model,
        serialNumber: asset.serialNumber ?? createPayload.serialNumber,
        supplier: asset.supplier ?? createPayload.supplier,
        purchaseCost: asset.purchaseCost ?? createPayload.purchaseCost,
        replacementCost: asset.replacementCost ?? createPayload.replacementCost,
        currentValue: asset.currentValue ?? createPayload.currentValue,
        acquisitionDate: asset.acquisitionDate ?? createPayload.acquisitionDate,
        accessories: asset.accessories ?? createPayload.accessories,
        documents: asset.documents?.length ? asset.documents : createPayload.documents,
    };
};

const loadAssetForUpdate = async (
    apiActions: APIActionUtils,
    baseUrl: string,
    bearerToken: string,
    assetId: string,
): Promise<AssetResponse> => {
    if (createdAsset) return createdAsset;

    const response = await fetchAssetById(apiActions, baseUrl, bearerToken, assetId);
    expect(response.status(), 'Expected status 200 when loading asset for update').toBe(200);
    return response.json() as Promise<AssetResponse>;
};

test.describe.serial('OMS Asset API Tests', () => {
    test('POST - Asset Create @api', async ({
        apiActions,
        apiAssertions,
        apiAssertionHelper,
        apiFileUtils,
        apiLogger,
    }) => {
        const { baseUrl, bearerToken } = await readAssetEnvironment(apiFileUtils);
        const payload = buildCreatePayload();

        await apiAssertionHelper.step('Validate Asset Create JSON metadata', () => {
            validateSchema(payload, 'asset_create_request.schema.json');
        });

        const imageBuffer = await readImageBuffer(apiFileUtils);
        apiLogger.info(`Preparing multipart upload: ${IMAGE_FILE_NAME} (${IMAGE_MIME_TYPE})`);

        const response = await apiActions.fetch(`${baseUrl}${Routes.ASSET_CREATE}`, {
            method: 'POST',
            headers: buildHeaders(bearerToken),
            multipart: {
                documents: {
                    name: IMAGE_FILE_NAME,
                    mimeType: IMAGE_MIME_TYPE,
                    buffer: imageBuffer,
                },
                asset: {
                    name: 'asset.json',
                    mimeType: 'application/json',
                    buffer: Buffer.from(JSON.stringify(payload)),
                },
            },
        });

        await apiAssertionHelper.step('Assert Asset Create response', async () => {
            await apiAssertions.assertStatusCode(response, 201);

            const responseText = await apiActions.getResponseText(response);
            apiAssertions.assertTruthy(responseText, {
                message: 'Asset Create response body must not be empty',
            });

            createdAssetId = extractAssetId(responseText, baseUrl);
            apiLogger.info(`Created Asset ID: ${createdAssetId}`);
        });
    });

    test('GET - Asset by created ID @api', async ({
        apiActions,
        apiAssertions,
        apiAssertionHelper,
        apiFileUtils,
        apiLogger,
    }) => {
        const { baseUrl, bearerToken, env } = await readAssetEnvironment(apiFileUtils);
        const createdInSuite = createdAssetId !== undefined;
        const assetId = await resolveAssetId(env);

        apiLogger.info(`Fetching Asset ID: ${assetId}`);
        const response = await fetchAssetById(apiActions, baseUrl, bearerToken, assetId);

        await apiAssertionHelper.step('Assert Get Asset response', async () => {
            await apiAssertions.assertResponseOK(response);
            apiAssertions.assertStatusCode(response, 200);

            const body = await apiActions.getResponseJson<AssetResponse>(response);
            validateSchema(body, 'asset_response.schema.json');

            apiAssertions.assertEqual(body.id, assetId, {
                message: 'Returned asset ID must match requested asset ID',
            });
            expect(body.assetNumber, 'Returned assetNumber should be a non-empty string').toMatch(/^L\d+$/);
            apiAssertions.assertTruthy(body.serialNumber, {
                message: 'Returned serialNumber must not be empty',
            });
            apiAssertions.assertProperty(body, 'active');
            apiAssertions.assertEqual(typeof body.active, 'boolean', {
                message: 'Returned active must be a Boolean',
            });
            apiAssertions.assertProperty(body, 'status');
            apiAssertions.assertEqual(typeof body.status.id, 'string', {
                message: 'Returned status.id must be a string',
            });

            if (createdInSuite) {
                const createPayload = buildCreatePayload();
                apiAssertions.assertEqual(body.serialNumber, createPayload.serialNumber, {
                    message: 'Returned serialNumber must match create payload',
                });
                apiAssertions.assertEqual(body.active, createPayload.active, {
                    message: 'Returned active must match create payload',
                });
                apiAssertions.assertEqual(body.status.id, createPayload.status.id, {
                    message: 'Returned status.id must match create payload',
                });
                apiAssertions.assertEqual(body.description, createPayload.description, {
                    message: 'Returned description must match create payload',
                });
                apiAssertions.assertEqual(body.legacyAssetNumber, createPayload.legacyAssetNumber, {
                    message: 'Returned legacyAssetNumber must match create payload',
                });
                apiAssertions.assertEqual(body.manufacturer, createPayload.manufacturer, {
                    message: 'Returned manufacturer must match create payload',
                });
                apiAssertions.assertEqual(body.model, createPayload.model, {
                    message: 'Returned model must match create payload',
                });
                apiAssertions.assertEqual(body.supplier, createPayload.supplier, {
                    message: 'Returned supplier must match create payload',
                });
                apiAssertions.assertEqual(body.accessories, createPayload.accessories, {
                    message: 'Returned accessories must match create payload',
                });
            }

            createdAsset = body;
        });
    });

    test('PUT - Asset Edit @api', async ({
        apiActions,
        apiAssertions,
        apiAssertionHelper,
        apiFileUtils,
        apiLogger,
    }) => {
        const { baseUrl, bearerToken, env } = await readAssetEnvironment(apiFileUtils);
        const assetId = await resolveAssetId(env);
        const asset = await loadAssetForUpdate(apiActions, baseUrl, bearerToken, assetId);
        const payload = buildUpdatePayload(asset, assetId, ASSET_STATUS_ID);

        await apiAssertionHelper.step('Validate Asset Edit payload', () => {
            validateSchema(payload, 'asset_update_request.schema.json');
        });

        apiLogger.info(`Editing Asset ID: ${assetId}`);
        const response = await apiActions.put(`${baseUrl}${Routes.ASSET_UPDATE}`, {
            headers: buildHeaders(bearerToken, true),
            data: payload,
        });

        await apiAssertionHelper.step('Assert Asset Edit response', () => {
            apiAssertions.assertSuccessfulResponse(response, {
                message: 'Asset Edit response must be successful',
            });
            apiLogger.info(`Asset Edit response status: ${response.status()}`);
        });
    });

    test('PUT - Asset Inactive @api', async ({
        apiActions,
        apiAssertions,
        apiAssertionHelper,
        apiFileUtils,
        apiLogger,
    }) => {
        const { baseUrl, bearerToken, env } = await readAssetEnvironment(apiFileUtils);
        const assetId = await resolveAssetId(env);
        const asset = await loadAssetForUpdate(apiActions, baseUrl, bearerToken, assetId);
        const payload = buildUpdatePayload(asset, assetId, INACTIVE_STATUS_ID);

        await apiAssertionHelper.step('Validate Asset Inactive payload', () => {
            validateSchema(payload, 'asset_update_request.schema.json');
        });

        apiLogger.info(`Changing status for Asset ID: ${assetId}`);
        const response = await apiActions.put(`${baseUrl}${Routes.ASSET_UPDATE}`, {
            headers: buildHeaders(bearerToken, true),
            data: payload,
        });

        await apiAssertionHelper.step('Assert Asset Inactive response', () => {
            apiAssertions.assertSuccessfulResponse(response, {
                message: 'Asset Inactive response must be successful',
            });
            apiLogger.info(`Asset Inactive response status: ${response.status()}`);
            apiLogger.info(`Requested top-level active for Inactive update: ${String(payload.active)}`);
        });
    });

    test('GET - Verify final Asset status @api', async ({
        apiActions,
        apiAssertions,
        apiAssertionHelper,
        apiFileUtils,
        apiLogger,
    }) => {
        const { baseUrl, bearerToken, env } = await readAssetEnvironment(apiFileUtils);
        const assetId = await resolveAssetId(env);

        apiLogger.info(`Verifying final status for Asset ID: ${assetId}`);
        const response = await fetchAssetById(apiActions, baseUrl, bearerToken, assetId);

        await apiAssertionHelper.step('Assert final Asset status', async () => {
            await apiAssertions.assertResponseOK(response);
            apiAssertions.assertStatusCode(response, 200);

            const body = await apiActions.getResponseJson<AssetResponse>(response);
            validateSchema(body, 'asset_response.schema.json');

            apiAssertions.assertEqual(body.id, assetId, {
                message: 'Final asset ID must match requested asset ID',
            });
            apiAssertions.assertResponseProperty(body, 'status');
            apiAssertions.assertEqual(body.status.id, INACTIVE_STATUS_ID, {
                message: 'Final status.id must match requested inactive status',
            });

            apiLogger.info(`Final top-level active value: ${String(body.active)}`);
        });
    });
});
