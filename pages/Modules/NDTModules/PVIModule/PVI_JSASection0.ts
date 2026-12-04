// pages/Modules/NDTModules/PVIModule/PVI_JSASection0.ts
import type { Locator, Page } from '@playwright/test';
import type { OmsPageServices } from '../../../common/pageServices';
import { xp } from './pviCommon';

export class PVI_JSASection0 {
    private readonly deps: OmsPageServices;

    private readonly notApplicable: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.deps = deps;

        this.notApplicable = xp(
            page,
            `//button[@id="notApplicable" or @data-original-title="JSA is not required" or @class="btn btn-success jsaApplicableOrNot btn-sm"]`
        );
    }

    /** Marks JSA as not applicable and skips all safety question fields. */
    async jsaSection0Buttons(): Promise<void> {
        await this.notApplicable.click();
        this.deps.logger.info('[PVI JSA] Marked JSA as not applicable.');
    }
}
