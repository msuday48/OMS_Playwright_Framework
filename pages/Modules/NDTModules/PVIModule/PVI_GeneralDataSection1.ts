// pages/Modules/NDTModules/PVIModule/PVI_GeneralDataSection1.ts
import { expect, type Locator, type Page } from '@playwright/test';
import * as path from 'path';
import type { OmsPageServices } from '../../../common/pageServices';
import { isVisibleWithin, waitForAjaxIdle, xp } from './pviCommon';

/** File uploaded for PO / Special instruction / Client job request documents. */
const UPLOAD_FILE = 'FeSteel600.pdf';
/** Folder that holds UPLOAD_FILE. Adjust if your test data lives elsewhere. */
const UPLOAD_DIR = path.resolve(process.cwd(), 'TestData');

export class PVI_GeneralDataSection1 {
    private readonly page: Page;
    private readonly deps: OmsPageServices;

    private readonly understoodButton: Locator;
    private readonly purchaseOrderButton: Locator;
    private readonly specialInstructionButton: Locator;
    private readonly clientJobRequestButton: Locator;
    private readonly specificationYesButton: Locator;
    private readonly specificationNoButton: Locator;
    private readonly specificationField: Locator;
    private readonly anyWorkScopeNoButton: Locator;
    private readonly anyWorkScopeField: Locator;
    private readonly saveAndContinueButton: Locator;

    // Document upload modal (shared by PO / SI / CJRN buttons)
    private readonly documentFileInput: Locator;
    private readonly documentsModalCloseBtn: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;

        // Same XPaths as Selenium. .first() mirrors Selenium findElement (first match) and avoids Playwright strict-mode errors.
        this.understoodButton = xp(page, `//button[@class="btn btn-success btn-understood btn-sm"]`).first();
        this.purchaseOrderButton = xp(page, `//button[@data-original-title="Download/Upload purchase order document"]`).first();
        this.specialInstructionButton = xp(page, `//button[@data-original-title="Download/Upload special instructions document"]`).first();
        this.clientJobRequestButton = xp(page, `//button[@data-original-title="Download/Upload Client Job Request No. document"]`).first();
        this.specificationYesButton = xp(page, `//input[@id="safetyQAhazardAndAction1"][@value="YES"]`);
        this.specificationNoButton = xp(page, `//input[@id="safetyQAhazardAndAction1"][@value="NO"]`);
        this.specificationField = xp(page, `//input[@id='safetyQAAnswer1']`);
        this.anyWorkScopeNoButton = xp(page, `//input[@id="safetyQAhazardAndAction2"][@value="NO"]`);
        this.anyWorkScopeField = xp(page, `//input[@id='safetyQAAnswer2']`);
        this.saveAndContinueButton = xp(page, `//div[@class='btn-group pull-right']//button[@id='next_form']`).first();

        this.documentFileInput = page.locator('#jobDocument');
        this.documentsModalCloseBtn = page.locator('#close-documents-modal');
    }

    /**
     * Replacement for omsCommonUtility.fileUpload(): no native OS dialog / Robot needed.
     * The page auto-submits the upload on the file input's change event (#jobDocument -> #multiFileUpload).
     */
    private async uploadDocument(trigger: Locator, fileName: string = UPLOAD_FILE): Promise<void> {
        await trigger.click();
        await this.documentFileInput.waitFor({ state: 'attached' });
        await this.documentFileInput.setInputFiles(path.join(UPLOAD_DIR, fileName));
        await waitForAjaxIdle(this.page);

        // The documents modal is static-backdrop and would block the next click, so close it if still open.
        if (await isVisibleWithin(this.documentsModalCloseBtn, 3_000)) {
            await this.documentsModalCloseBtn.click();
            await expect(this.documentsModalCloseBtn).toBeHidden();
        }
    }

    async generalDataSection1Buttons(specFieldNoText: string, specFieldYesText: string, workScopeFieldText: string): Promise<void> {
        const log = this.deps.logger;
        log.info('Executing PVI General Data Section 1 workflow');

        await this.understoodButton.click();

        await this.uploadDocument(this.purchaseOrderButton);
        await this.uploadDocument(this.specialInstructionButton);
        await this.uploadDocument(this.clientJobRequestButton);

        await this.specificationNoButton.click();
        await this.specificationField.fill(specFieldNoText);
        await this.specificationYesButton.click();
        await this.specificationField.fill(specFieldYesText);
        await this.anyWorkScopeNoButton.click();
        await this.anyWorkScopeField.fill(workScopeFieldText);
        await this.saveAndContinueButton.click();

        log.info('PVI General Data Section 1 completed and Save & Continue clicked.');
    }
}