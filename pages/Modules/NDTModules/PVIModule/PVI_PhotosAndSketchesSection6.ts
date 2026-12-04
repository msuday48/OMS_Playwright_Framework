// pages/Modules/NDTModules/PVIModule/PVI_PhotosAndSketchesSection6.ts
import { expect, type Locator, type Page } from '@playwright/test';
import type { OmsPageServices } from '../../../common/pageServices';
import { isVisibleWithin, waitForAjaxIdle, waitForLoad, xp } from './pviCommon';

export class PVI_PhotosAndSketchesSection6 {
    private readonly page: Page;
    private readonly deps: OmsPageServices;

    private readonly imageClick: Locator;
    private readonly importInputField: Locator;
    private readonly downloadAllButton: Locator;
    private readonly rearrangePhotosOrderButton: Locator;
    private readonly imagesPerPageDropdown: Locator;
    private readonly addNewImageButton: Locator;
    private readonly imageCaption: Locator;
    private readonly imageFileInput: Locator;
    private readonly imageUploadButton: Locator;

    private readonly image1ViewButton: Locator;
    private readonly imageCloseButton: Locator;
    private readonly image1DownloadButton: Locator;
    private readonly image1ReplaceButton: Locator;
    private readonly image1OrderNumberInput: Locator;
    private readonly image2OrderNumberInput: Locator;

    private readonly saveAndContinueButton: Locator;

    private readonly addNewInternalDocumentButton: Locator;
    private readonly internalDocumentUnderstoodBtn: Locator;
    private readonly internalSpecialInstructionsBtn: Locator;
    private readonly internalDrawingCaption2: Locator;
    private readonly internalDrawing2Delete: Locator;
    private readonly internalDrawing2DeletePopupYesButton: Locator;

    private readonly addNewExternalDocumentButton: Locator;
    private readonly externalDocumentUnderstoodBtn: Locator;
    private readonly externalSpecialInstructionsBtn: Locator;
    private readonly externalDrawingCaption2: Locator;

    private readonly documentSelectAllCheckbox: Locator;
    private readonly documentSelectionCheckbox: Locator;
    private readonly documentImportConfirmButton: Locator;
    private readonly travelStartTimeDropdown: Locator;

    private readonly modalBackdrop: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;

        this.imageClick = xp(page, `(//h4[contains(@class, 'panel-title')])[1]`);
        this.importInputField = xp(page, `//input[@id='importData' and contains(@class, 'ui-autocomplete-input')]`);
        this.downloadAllButton = xp(page, `//button[contains(@class, 'downloadAll')]`);
        this.rearrangePhotosOrderButton = page.locator('#rearrangePhotosOrderButton');
        this.imagesPerPageDropdown = page.locator('#noOfImagesPerPage');
        this.addNewImageButton = page.locator('button#image');
        this.imageCaption = page.locator('#file-caption');
        this.imageFileInput = page.locator('#aksfileupload');
        this.imageUploadButton = page.locator('#btn-upload');

        this.image1ViewButton = xp(page, `(//button[contains(@class, 'btnView')])[1]`);
        this.imageCloseButton = xp(page, `//div[@id='imagemodal']//button[text()='Close']`);
        this.image1DownloadButton = xp(page, `(//button[contains(@class, 'btnDownload')])[1]`);
        this.image1ReplaceButton = xp(page, `(//button[contains(@class, 'btnReplaceImage')])[1]`);
        this.image1OrderNumberInput = xp(page, `(//input[contains(@class, 'photoOrderNo')])[1]`);
        this.image2OrderNumberInput = xp(page, `(//input[contains(@class, 'photoOrderNo')])[2]`);

        this.saveAndContinueButton = xp(page, `//button[@id='next_form' and contains(@class, 'next_form')]`);

        this.addNewInternalDocumentButton = xp(page, `//button[@data-type='internalDrawingsAndDocuments' and contains(@class,'btn-add-new')]`);
        this.internalDocumentUnderstoodBtn = xp(page, `//button[@id='btn-understood' and @data-type='internalDrawingsAndDocuments']`);
        this.internalSpecialInstructionsBtn = xp(page, `//button[@data-type='internalDrawingsAndDocuments' and contains(@class,'specialInstructions')]`);
        this.internalDrawingCaption2 = xp(page, `//div[@data-internalphotoindex='2']//input[contains(@class,'internalPhotographCaption')]`);
        this.internalDrawing2Delete = xp(page, `(//button[@data-original-title="Delete document"])[2]`);
        this.internalDrawing2DeletePopupYesButton = xp(
            page,
            `//button[@class="btn btn-success pull-right" or @data-bb-handler="confirm" or normalize-space()='Yes']`
        );

        this.addNewExternalDocumentButton = xp(page, `//button[@data-type='drawingsAndDocuments' and contains(@class,'btn-add-new')]`);
        this.externalDocumentUnderstoodBtn = xp(page, `//button[@id='btn-understood' and @data-type='drawingsAndDocuments']`);
        this.externalSpecialInstructionsBtn = xp(page, `//button[@data-type='drawingsAndDocuments' and contains(@class,'specialInstructions')]`);
        this.externalDrawingCaption2 = xp(
            page,
            `(//input[@data-bvalidator="required" and @class="photographCaption form-control changeCaps"])[2]`
        );

        this.documentSelectAllCheckbox = page.locator('#selectAll');
        this.documentSelectionCheckbox = page.locator('#selectedDoc0');
        this.documentImportConfirmButton = page.locator('#importDocuments');
        this.travelStartTimeDropdown = xp(page, `//div[@id='childDiv1']//select[@id='travelStart1']`);

        this.modalBackdrop = page.locator('.modal-backdrop');
    }

    /** Types the RTRecordNo key-by-key to trigger the autocomplete, then waits for the import to finish. */
    async importRelatedInformation(): Promise<void> {
        const recordNo = await this.deps.env.requiredEnvValue('RTRecordNo');

        await expect(this.importInputField).toBeVisible({ timeout: 10_000 });
        await this.importInputField.clear();
        await this.importInputField.pressSequentially(recordNo, { delay: 150 });

        await this.page.locator('#reportNoLoadingDiv').waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => undefined);
        await this.page.locator('#importModal').waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => undefined);
    }

    async imageUpload(): Promise<void> {
        await this.deps.fileUtils.uploadFile(this.imageFileInput, 'OMS Business.PNG');
        await expect(this.imageUploadButton).toBeEnabled();
        await this.imageUploadButton.click();
    }

    async imageScreenshotSketches(): Promise<void> {
        // await this.importRelatedInformation();  // disabled in the Selenium flow as well

        await this.addNewImageButton.click();
        await expect(this.imageCaption).toBeVisible();
        await this.imageCaption.fill('General view');
        await this.imageUpload();

        await waitForLoad(this.page, 5, this.deps.logger); // upload API
        await waitForAjaxIdle(this.page);

        await this.imagesPerPageDropdown.selectOption({ value: '4' });
        await this.downloadAllButton.click();
        await this.imageClick.click(); // click header to clear overlays

        await this.image1ViewButton.click();
        await expect(this.imageCloseButton).toBeVisible();
        await this.imageCloseButton.click();

        await this.image1DownloadButton.click();
        await this.image1ReplaceButton.click();
        await this.addNewImageButton.click();
        await this.imageUpload();

        await waitForLoad(this.page, 10, this.deps.logger);
        await waitForAjaxIdle(this.page);

        await expect(this.image1OrderNumberInput).toBeVisible();
        await this.image1OrderNumberInput.click();
        await this.image1OrderNumberInput.clear();
        await this.image1OrderNumberInput.fill('2');

        await this.image2OrderNumberInput.click();
        await this.image2OrderNumberInput.clear();
        await this.image2OrderNumberInput.fill('1');

        await this.rearrangePhotosOrderButton.click();
        await waitForLoad(this.page, 5, this.deps.logger);
        await waitForAjaxIdle(this.page);
    }

    async handleImportModal(): Promise<void> {
        await this.documentSelectAllCheckbox.click();
        await this.documentSelectionCheckbox.click();
        await this.documentImportConfirmButton.click();
        await waitForLoad(this.page, 5, this.deps.logger);
        await waitForAjaxIdle(this.page);
    }

    async internalDrawingsSketchesReports(): Promise<void> {
        await this.addNewInternalDocumentButton.click();
        await this.internalDocumentUnderstoodBtn.click();

        await this.imageUpload();
        await waitForLoad(this.page, 5, this.deps.logger);
        await waitForAjaxIdle(this.page);

        await this.internalSpecialInstructionsBtn.click();
        await this.handleImportModal();

        await expect(this.internalDrawingCaption2).toBeVisible({ timeout: 10_000 });
        await this.internalDrawingCaption2.click();
        await this.internalDrawingCaption2.fill('General view'); // fill replaces the Ctrl+A + type
        await this.internalDrawingCaption2.dispatchEvent('change');

        // Delete second document
        await this.internalDrawing2Delete.click();
        await expect(this.internalDrawing2DeletePopupYesButton).toBeVisible();
        await this.internalDrawing2DeletePopupYesButton.click();

        await waitForAjaxIdle(this.page);
        await this.modalBackdrop.first().waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => undefined);
    }

    async externalDrawingsSketchesReports(): Promise<void> {
        await this.addNewExternalDocumentButton.click();
        await this.externalDocumentUnderstoodBtn.click();
        await this.imageUpload();
        await waitForLoad(this.page, 5, this.deps.logger);
        await waitForAjaxIdle(this.page);
        await this.externalSpecialInstructionsBtn.click();
        await this.handleImportModal();
        await this.externalDrawingCaption2.fill('General view');
        await waitForAjaxIdle(this.page);
    }

    async saveAndContinueToSection7(): Promise<void> {
        await waitForAjaxIdle(this.page);
        await this.modalBackdrop.first().waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => undefined);

        await this.saveAndContinueButton.scrollIntoViewIfNeeded();
        await this.saveAndContinueButton.click();
        await waitForLoad(this.page, 10, this.deps.logger);

        // Section 7 sometimes needs a second click (same behaviour as the Selenium flow)
        if (!(await isVisibleWithin(this.travelStartTimeDropdown, 5_000))) {
            await this.saveAndContinueButton.click();
        }
    }
}
