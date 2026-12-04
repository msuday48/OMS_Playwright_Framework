// pages/Modules/NDTModules/PVIModule/PVIPageManager.ts
import type { Page } from '@playwright/test';
import { HomeMenus } from '../../../Home/HomeMenus';
import type { OmsPageServices } from '../../../common/pageServices';
import { PVI_CurrentRecordTracker } from './PVI_CurrentRecordTracker';
import { PVI_ExternalInspectionSection4 } from './PVI_ExternalInspectionSection4';
import { PVI_GeneralDataSection1 } from './PVI_GeneralDataSection1';
import { PVI_InspectionInstrumentsSection3 } from './PVI_InspectionInstrumentsSection3';
import { PVI_InternalInspection_Section5 } from './PVI_InternalInspection_Section5';
import { PVI_jobInformationSection2 } from './PVI_jobInformationSection2';
import { PVI_JSASection0 } from './PVI_JSASection0';
import { PVI_PhotosAndSketchesSection6 } from './PVI_PhotosAndSketchesSection6';
import { PVI_SearchAddProcessData } from './PVISearchAddProcessData';
import { PVI_SummaryPage } from './PVI_SummaryPage';
import { PVI_TimeAndCostingSection7 } from './PVI_TimeAndCostingSection7';

/**
 * Lazy access to the PVI page objects.
 * The Selenium flow moves between browser windows (Summary -> "PVI Section 0" -> sections -> Summary).
 * Playwright locators are bound to one Page, so call useWindow(page) whenever the working window changes;
 * cached page objects are discarded and rebuilt against the new Page.
 */
export class PVIPageManager {
    private page: Page;
    private readonly deps: OmsPageServices;
    private readonly cache = new Map<string, object>();

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;
    }

    /** Point every PVI page object at a different window/tab. */
    useWindow(page: Page): void {
        this.page = page;
        this.cache.clear();
    }

    get currentPage(): Page {
        return this.page;
    }

    private lazy<T extends object>(key: string, create: () => T): T {
        let instance = this.cache.get(key) as T | undefined;
        if (!instance) {
            instance = create();
            this.cache.set(key, instance);
        }
        return instance;
    }

    get homeMenus(): HomeMenus { return this.lazy('home', () => new HomeMenus(this.page, this.deps)); }
    get searchAddProcessData(): PVI_SearchAddProcessData { return this.lazy('search', () => new PVI_SearchAddProcessData(this.page, this.deps)); }
    get summaryPage(): PVI_SummaryPage { return this.lazy('summary', () => new PVI_SummaryPage(this.page, this.deps)); }
    get currentRecordTracker(): PVI_CurrentRecordTracker { return this.lazy('tracker', () => new PVI_CurrentRecordTracker(this.page, this.deps)); }
    get jsaSection0(): PVI_JSASection0 { return this.lazy('s0', () => new PVI_JSASection0(this.page, this.deps)); }
    get generalDataSection1(): PVI_GeneralDataSection1 { return this.lazy('s1', () => new PVI_GeneralDataSection1(this.page, this.deps)); }
    get jobInformationSection2(): PVI_jobInformationSection2 { return this.lazy('s2', () => new PVI_jobInformationSection2(this.page, this.deps)); }
    get inspectionInstrumentsSection3(): PVI_InspectionInstrumentsSection3 { return this.lazy('s3', () => new PVI_InspectionInstrumentsSection3(this.page, this.deps)); }
    get externalInspectionSection4(): PVI_ExternalInspectionSection4 { return this.lazy('s4', () => new PVI_ExternalInspectionSection4(this.page, this.deps)); }
    get internalInspectionSection5(): PVI_InternalInspection_Section5 { return this.lazy('s5', () => new PVI_InternalInspection_Section5(this.page, this.deps)); }
    get photosAndSketchesSection6(): PVI_PhotosAndSketchesSection6 { return this.lazy('s6', () => new PVI_PhotosAndSketchesSection6(this.page, this.deps)); }
    get timeAndCostingSection7(): PVI_TimeAndCostingSection7 { return this.lazy('s7', () => new PVI_TimeAndCostingSection7(this.page, this.deps)); }
}