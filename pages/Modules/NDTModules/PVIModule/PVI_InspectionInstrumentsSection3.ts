// pages/Modules/NDTModules/PVIModule/PVI_InspectionInstrumentsSection3.ts
import type { Locator, Page } from '@playwright/test';
import type { OmsPageServices } from '../../../common/pageServices';
import { xp } from './pviCommon';

export class PVI_InspectionInstrumentsSection3 {
    // Not readonly: this section switches the working window (see switchToSection3Window).
    private page: Page;
    private readonly deps: OmsPageServices;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;
    }

    // Locators are getters so they always bind to the CURRENT window.
    private get taggedButton(): Locator { return this.page.locator('#electricalCableTaggedA'); }
    private get illuminanceLux(): Locator { return this.page.locator('#illuminanceLux'); }
    private get instrumentsCalibration(): Locator { return xp(this.page, `(//input[@id='qcStatCalibrated'])[1]`); }
    private get saveAndContinueButton(): Locator { return xp(this.page, `(//button[@id='next_form'])[1]`); }
    private get firstOption(): Locator { return xp(this.page, `(//li[contains(@class,'select2-results__option')])[2]`); }

    private instrumentDropdown(index: number): Locator {
        return xp(this.page, `//select[@id='instrument${index}']/following-sibling::span`);
    }

    /**
     * Closes the 3rd window, returns to the 2nd, walks back 5 pages (same as the Selenium flow),
     * then picks the first option for instrument1..instrument9.
     * @returns the Page that is now active, so the caller can hand it to PVIPageManager.useWindow().
     */
    async selectAllInstrumentsFirstOption(): Promise<Page> {
        this.page = await this.switchToSection3Window();

        for (let i = 0; i < 5; i++) {
            await this.page.goBack({ waitUntil: 'domcontentloaded' });
        }

        for (let i = 1; i <= 9; i++) {
            await this.instrumentDropdown(i).click();
            // Playwright's click auto-retries when intercepted, so the Selenium JS-click fallback is not needed.
            await this.firstOption.click();
        }
        return this.page;
    }

    async saveAndContinue(): Promise<void> {
        await this.taggedButton.click();
        await this.illuminanceLux.fill('123');
        await this.instrumentsCalibration.click();
        await this.saveAndContinueButton.click();
    }

    /** Selenium sifttoSection3Window: with 3+ windows open, close window[2] and focus window[1]. */
    private async switchToSection3Window(): Promise<Page> {
        const pages = this.page.context().pages();
        const window1 = pages[1];
        const window2 = pages[2];

        if (pages.length >= 3 && window1 && window2) {
            this.deps.logger.info(`[PVI SECTION 3] Closing window 2: ${await window2.title()}`);
            await window2.close();
            await window1.bringToFront();
            this.deps.logger.info(`[PVI SECTION 3] Back on window 1: ${await window1.title()}`);
            return window1;
        }
        this.deps.logger.info('[PVI SECTION 3] Fewer than three windows are open; staying on the current window.');
        return this.page;
    }
}