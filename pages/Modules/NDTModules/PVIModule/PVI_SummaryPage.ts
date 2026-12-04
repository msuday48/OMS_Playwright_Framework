// pages/Modules/NDTModules/PVIModule/PVI_SummaryPage.ts
import { expect, type Locator, type Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { xpathLiteral } from '../../../../utils/xpath';
import type { OmsPageServices } from '../../../common/pageServices';
import { PVI_CurrentRecordTracker } from './PVI_CurrentRecordTracker';
import { isVisibleWithin, optionalEnvValue, waitForAjaxIdle, waitForLoad, xp, xpAll } from './pviCommon';

const ROW_CONTAINER = `//div[contains(concat(' ', normalize-space(@class), ' '), ' dashboardRecord ')]`;

/** File used by summaryButtons() uploads. */
const UPLOAD_FILE = 'FeSteel600.pdf';
/** Folder that holds UPLOAD_FILE. Adjust to your test-data location. */
const UPLOAD_DIR = path.resolve(process.cwd(), 'TestData');

/** Labels that must appear in the endorsed report PDF. */
const REQUIRED_PDF_LABELS: readonly string[] = [
    // Header & General Job Data
    'Report number', 'Customer name', 'Address', 'Requested by', 'Purchase Order', 'Accredited laboratory',
    'Test date', 'Job address', 'Job description', 'Identification', 'Material grade', 'Test specification',
    'Test method', 'Test procedure', 'Acceptence criteria',
    // Processing & Equipment Information
    'Image processing', 'Imaging film/device', 'IQI type', 'Intensifying screens', 'Equipment lot',
    'Surface condition', 'Radiation source',
    // Personnel, Review & Signatory Data
    'Approved tester', 'Evaluated by', 'Reviewed', 'Test results',
    'Accredited for compliance with ISO / IEC 17025 - Calibration', 'Signatory', 'Report issued on',
];

export class PVI_SummaryPage {
    private readonly page: Page;
    private readonly deps: OmsPageServices;
    private readonly tracker: PVI_CurrentRecordTracker;

    // ---------- static locators ----------
    private readonly quoteButton: Locator;
    private readonly poButton: Locator;
    private readonly clientCorrespondenceButton: Locator;
    private readonly clientWorkInstructionButton: Locator;
    private readonly newButton: Locator;
    private readonly newButtonPopupYes: Locator;
    private readonly rtModuleFirstRecordNo: Locator;

    // ---------- modals ----------
    private readonly signAndFinaliseModalTitle: Locator;
    private readonly issueEndorsedReportBtn: Locator;
    private readonly copyModalTitle: Locator;
    private readonly copyUnderstoodBtn: Locator;
    private readonly sameCompanyNameBtn: Locator;
    private readonly copyReasonInputField: Locator;
    private readonly copyProceedBtn: Locator;
    private readonly differentCompanyNameBtn: Locator;
    private readonly clientNameInput: Locator;
    private readonly clientAddressInput: Locator;
    private readonly requestedByInput: Locator;
    private readonly companySubmitBtn: Locator;
    private readonly emailDraftRecordItem: Locator;
    private readonly emailDraftReportItem: Locator;
    private readonly emailClientDeclarationItem: Locator;
    private readonly specialInstructionUnderstoodBtn: Locator;
    private readonly sendEmailSubmitBtn: Locator;
    private readonly activityHistoryModalContent: Locator;
    private readonly activityHistoryCloseBtn: Locator;
    private readonly emailExternallyReasonInput: Locator;
    private readonly emailExternallySubmitBtn: Locator;

    // Documents modal (Quote / PO / CD / SI uploads)
    private readonly documentFileInput: Locator;
    private readonly documentsModalCloseBtn: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;
        this.tracker = new PVI_CurrentRecordTracker(page, deps);

        this.quoteButton = xp(page, `//button[contains(text(),'Quote')]`).first();
        this.poButton = xp(page, `//button[@id='purchaseOrderUpload']`).first();
        this.clientCorrespondenceButton = xp(page, `//button[@data-type='CD']`).first();
        this.clientWorkInstructionButton = xp(page, `//button[@data-type='SI']`).first();
        this.newButton = xp(page, `//button[@data-original-title='Add new record']`);
        this.newButtonPopupYes = xp(page, `//button[@data-bb-handler='confirm']`);
        this.rtModuleFirstRecordNo = xp(page, `(//a[contains(@class,'autoBoxWidth')])[1]`);

        this.signAndFinaliseModalTitle = xp(page, `//h4[@class='modal-title' and contains(normalize-space(),'Sign & Finalise')]`);
        this.issueEndorsedReportBtn = xp(page, `//div[contains(@class,'modal-dialog')]//button[@data-bb-handler='btn2']`);
        this.copyModalTitle = xp(page, `//h4[@class='modal-title' and normalize-space()='Copy']`);
        this.copyUnderstoodBtn = xp(page, `//div[contains(@class,'modal-dialog')]//button[@data-bb-handler='confirm' and normalize-space()='Understood']`);
        this.sameCompanyNameBtn = xp(page, `//button[@data-bb-handler='sameName' or contains(normalize-space(),'The same company name')]`);
        this.copyReasonInputField = page.locator('#reasonText');
        this.copyProceedBtn = page.locator('#btn1');
        this.differentCompanyNameBtn = xp(page, `//button[@data-bb-handler='differentName' or contains(normalize-space(),'Different name')]`);
        this.clientNameInput = page.locator('#clientName');
        this.clientAddressInput = page.locator('#clientAddress');
        this.requestedByInput = xp(page, `//input[@data-bvalidator='required' and @id='requestedBy']`);
        this.companySubmitBtn = xp(page, `//button[@id='btn2' or normalize-space()='Submit']`);
        this.emailDraftRecordItem = page.locator('#emailRecord');
        this.emailDraftReportItem = page.locator('#emailReport');
        this.emailClientDeclarationItem = page.locator('#emailAdminInfo');
        this.specialInstructionUnderstoodBtn = xp(page, `//div[contains(@class,'modal-dialog')]//button[contains(@class,'btn-understood') and normalize-space()='Understood']`);
        this.sendEmailSubmitBtn = page.locator('#sendEmail');
        this.activityHistoryModalContent = page.locator('#auditInfoContent');
        this.activityHistoryCloseBtn = xp(page, `//div[contains(@class,'modal-dialog')]//h4[contains(text(),'Activity history')]/ancestor::div[contains(@class,'modal-content')]//button[normalize-space()='Close']`);
        this.emailExternallyReasonInput = page.locator('#reasonInput');
        this.emailExternallySubmitBtn = xp(page, `//div[contains(@class,'modal-dialog')]//button[@data-bb-handler='confirm' and normalize-space()='Submit']`);

        this.documentFileInput = page.locator('#jobDocument');
        this.documentsModalCloseBtn = page.locator('#close-documents-modal');
    }

    // ---------- row-based locators ----------

    dashboardRecordRow(rowIndex: number): Locator {
        return xp(this.page, `(${ROW_CONTAINER})[${rowIndex}]`);
    }
    private rowAction(rowIndex: number, relativeXPath: string): Locator {
        return xp(this.page, `(${ROW_CONTAINER})[${rowIndex}]${relativeXPath}`);
    }
    private reviewButtonByRow(rowIndex: number): Locator {
        return this.rowAction(rowIndex, `//a[contains(@class,'reviewBtn') and normalize-space()='Review']`);
    }
    private signReportButtonByRow(rowIndex: number): Locator {
        return this.rowAction(rowIndex, `//a[contains(@class,'btn-sign') or contains(@class,'commitTest')]`);
    }

    // ---------- dynamic locators (by record no) ----------

    private well(recordNo: string, tail: string): Locator {
        return xp(this.page, `//a[contains(text(),${xpathLiteral(recordNo)})]/ancestor::div[contains(@class,'well')]${tail}`);
    }
    continueButton(recordNo: string): Locator {
        return xp(this.page, `//a[contains(text(),${xpathLiteral(recordNo)})]/ancestor::div[contains(@class,'row')]//a[contains(text(),'Continue')]`);
    }
    private reviewButton(recordNo: string): Locator {
        return this.well(recordNo, `//a[normalize-space()='Review']`);
    }
    private signReportButton(recordNo: string): Locator {
        return this.well(recordNo, `//a[contains(@class,'commitTest') or contains(@onclick,'signFinalise')]`);
    }
    private copyDataSetButton(recordNo: string): Locator {
        return this.well(recordNo, `//button[contains(@class,'cloneTestObjLink')]`);
    }
    private downloadButton(recordNo: string): Locator {
        return this.well(recordNo, `//div[contains(@class,'dropdown')]//img[contains(@class,'dropdown-toggle')]`);
    }
    private downloadEndorsedReportOption(recordNo: string): Locator {
        return this.well(
            recordNo,
            `//div[contains(@class,'dropdown')]//ul[contains(@class,'dropdown-menu')]//a[contains(normalize-space(),'ISO / IEC 17025 Calibration endorsed report') or contains(@href,'downloadNDTReport')]`
        );
    }
    private emailRecordAndReportButton(recordNo: string): Locator {
        return this.well(recordNo, `//button[contains(@class,'fa-envelope')]`);
    }
    private auditTrailButton(recordNo: string): Locator {
        return this.well(recordNo, `//div[contains(@class,'auditTrailLog')]//a[contains(@class,'auditLog')]`);
    }
    private activityHistoryButton(recordNo: string): Locator {
        return this.well(recordNo, `//button[contains(@class,'actionHistory')]`);
    }
    private emailExternallyButton(recordNo: string): Locator {
        return this.well(recordNo, `//div[@email-id]//button[contains(@class,'fa-envelope')]`);
    }

    // =========================================================================
    // WORKFLOW METHODS
    // =========================================================================

    /** Upload helper replacing omsCommonUtility.fileUpload(): sets the file on the documents modal input (auto-uploads on change). */
    private async uploadDocument(trigger: Locator, fileName: string = UPLOAD_FILE): Promise<void> {
        await trigger.click();
        await this.documentFileInput.waitFor({ state: 'attached' });
        await this.documentFileInput.setInputFiles(path.join(UPLOAD_DIR, fileName));
        await waitForAjaxIdle(this.page);
        if (await isVisibleWithin(this.documentsModalCloseBtn, 3_000)) {
            await this.documentsModalCloseBtn.click();
            await expect(this.documentsModalCloseBtn).toBeHidden();
        }
    }

    /**
     * Quote / PO / Client correspondence / Client work instruction uploads.
     * NOTE: in the Selenium version this method body is commented out (no-op).
     * It is implemented here but is not called from executeRTPostCompletionWorkflow, same as Selenium.
     */
    async summaryButtons(): Promise<void> {
        await this.uploadDocument(this.quoteButton);
        await this.uploadDocument(this.poButton);
        await this.uploadDocument(this.clientCorrespondenceButton);
        await this.uploadDocument(this.clientWorkInstructionButton);
    }

    /**
     * Creates a new PVI record. The record opens in a new "PVI Section 0" window; PVIRecordNo is captured
     * (summary list first, Section 0 heading as fallback) and saved to .env.
     * @returns the "PVI Section 0" window; hand it to PVIPageManager.useWindow() before filling the sections.
     */
    async newRecord(): Promise<Page> {
        const ctx = this.page.context();
        const log = this.deps.logger;
        log.info('Captured main parent summary window.');

        const childPromise = ctx.waitForEvent('page', { timeout: 60_000 }).catch(() => null);
        await this.newButton.click();
        if (await isVisibleWithin(this.newButtonPopupYes, 3_000)) {
            await this.newButtonPopupYes.click();
        }
        await waitForAjaxIdle(this.page);

        await this.page.bringToFront();
        await this.page.reload({ waitUntil: 'domcontentloaded' });

        let recordNo = '';
        // 1. primary locator on the Summary page
        try {
            await expect(this.rtModuleFirstRecordNo).not.toHaveText('', { timeout: 10_000 });
            recordNo = ((await this.rtModuleFirstRecordNo.innerText()) ?? '').trim();
            log.info(`✓ Captured PVI Record Number from primary locator: [${recordNo}]`);
        } catch {
            log.warn('Primary locator for PVI record number is missing or empty. Proceeding to fallback extraction...');
        }

        // 2. Section 0 window + fallback extraction
        const child = await childPromise;
        if (!child) throw new Error('The "PVI Section 0" window did not open after clicking New.');
        await child.waitForLoadState('domcontentloaded');
        await expect(child).toHaveTitle(/PVI Section 0/);
        log.info('✓ Switched focus to processing view: [PVI Section 0]');

        if (!recordNo) {
            log.info("Attempting to extract record number using fallback locator 'rtRecordnoSection0'...");
            const heading = xp(child, `//div[contains(@class,'col-sm-12')]/h4[contains(text(), 'RT Pre-start Job Safety Analysis')]`);
            await expect(heading).toBeVisible();
            const headingText = (await heading.innerText()).trim();
            log.info(`Found Section 0 heading text: ${headingText}`);

            // e.g. "CP26-0553-01 PVI" from "PVI Pre-start... - CP26-0553-01 PVI - OMS NDT Testing..."
            const match = /([A-Za-z]+\d{2}-\d{4}-\d{2}\s+PVI)/.exec(headingText);
            if (match?.[1]) {
                recordNo = match[1].trim();
                log.info(`✓ Extracted PVI Record Number from heading: [${recordNo}]`);
            } else {
                log.error(`Failed to extract PVI Record Number from heading text using regex. Text was: ${headingText}`);
            }
        }

        // 3. Save
        if (!recordNo) {
            throw new Error('CRITICAL: Failed to capture PVI Record Number from both primary and fallback locators.');
        }
        await this.deps.fileUtils.writeToEnvFile('PVIRecordNo', recordNo);
        log.info(`✓ Saved PVIRecordNo: ${recordNo}`);
        return child;
    }

    async reviewRecord(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Executing Step 1: Review for record: ${pviRecordNo}`);
        const target = pviRecordNo && pviRecordNo.trim() ? this.reviewButton(pviRecordNo) : this.reviewButtonByRow(1);

        const popupPromise = this.page.context().waitForEvent('page', { timeout: 10_000 }).catch(() => null);
        await target.click();
        await waitForAjaxIdle(this.page);

        const popup = await popupPromise;
        if (popup) {
            await popup.waitForLoadState('domcontentloaded');
            await expect(popup).toHaveTitle(/Review/);
            await popup.close();
            await this.page.bringToFront();
        } else {
            await waitForLoad(this.page, 15, this.deps.logger);
            await this.page.goBack({ waitUntil: 'domcontentloaded' });
        }
        await waitForAjaxIdle(this.page);
        this.deps.logger.info('Step 1: Navigated to Review and returned to PVI summary page.');
    }

    /** Call after reviewRecord(): asserts the record sits under "Ready to sign" in the tracker, then restores the summary. */
    async readyToSign(): Promise<void> {
        await this.verifyInTrackerAndRestore('Ready to sign', "PVI Record was not found under 'Ready to sign' status in Current Records Tracker!");
    }

    async signReport(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Executing Step 2: Sign Report for record: ${pviRecordNo}`);
        const target = pviRecordNo && pviRecordNo.trim() ? this.signReportButton(pviRecordNo) : this.signReportButtonByRow(1);
        await target.click();
        await expect(this.signAndFinaliseModalTitle).toBeVisible();
        await this.issueEndorsedReportBtn.click();
        await waitForAjaxIdle(this.page);
        this.deps.logger.info('Step 2: Endorsed calibration report issued and signed.');
    }

    /** Call after signReport(). */
    async readyToEmail(): Promise<void> {
        await this.verifyInTrackerAndRestore('Ready to email', "PVI Record was not found under 'Ready to email' status in Current Records Tracker!");
    }

    async readyToInvoice(): Promise<void> {
        // NOTE: the Selenium assert message said 'Ready to email' (copy/paste); the status checked is 'Ready for invoice'.
        await this.verifyInTrackerAndRestore('Ready for invoice', "PVI Record was not found under 'Ready for invoice' status in Current Records Tracker!");
    }

    private async verifyInTrackerAndRestore(status: string, failureMessage: string): Promise<void> {
        this.deps.logger.info(`Executing Tracker Validation: ${status}`);
        const summaryUrl = this.page.url();
        const found = await this.tracker.verifyRecordInTracker(status);
        if (this.page.url() !== summaryUrl) {
            await this.page.goto(summaryUrl, { waitUntil: 'domcontentloaded' });
            await waitForLoad(this.page, 15, this.deps.logger);
        }
        expect(found, failureMessage).toBe(true);
        this.deps.logger.info(`Tracker Verified: Record confirmed under '${status}' status.`);
    }

    // =========================================================================
    // CLIENT PORTAL NON-CONFORMITY WORKFLOW
    // =========================================================================

    /**
     * 1. Validates properties and derives job prefix.
     * 2. Closes extra windows, keeping the PVI summary open.
     * 3. Clients -> Customers, searches CreatedClient.
     * 4. Opens client Edit, Address tab, launches Client Portal.
     * 5. Profile 'Uday MS', filters PE001620 in Pressure Equipment.
     * 6. Fills both NCR comment boxes and submits.
     * 7. Closes extra windows and goes back twice to Search Clients.
     */
    async ncrTracker(): Promise<void> {
        const log = this.deps.logger;
        const ASSET = 'PE001620';
        log.info('Starting client portal non-conformity workflow [NcrTracker]');

        // 1. properties
        const pviRecordNo = (await this.deps.env.requiredEnvValue('PVIRecordNo')).trim();
        const createdClient = (await this.deps.env.requiredEnvValue('CreatedClient')).trim();

        // Job prefix e.g. 'LS26-0027' from 'LS26-0027-21 PVI'
        let jobPrefix = (pviRecordNo.split(' ')[0] ?? '').trim();
        if (/-\d+$/.test(jobPrefix)) jobPrefix = jobPrefix.slice(0, jobPrefix.lastIndexOf('-'));
        log.info(`Resolved PVIRecordNo: [${pviRecordNo}], Job Prefix: [${jobPrefix}], CreatedClient: [${createdClient}]`);

        // 2. keep the PVI summary window, close the rest
        const ctx = this.page.context();
        let pviSummary: Page | undefined;
        let generalSummary: Page | undefined;
        for (const p of ctx.pages()) {
            const title = await p.title();
            if (title.includes(jobPrefix) && title.includes('Summary')) {
                pviSummary = p;
            } else if (p.url().includes('/oms/pVI') || title.includes('Summary')) {
                generalSummary ??= p;
            }
        }
        const page = pviSummary ?? generalSummary ?? this.page;
        if (!pviSummary) log.warn(`Specific PVI summary title containing [${jobPrefix}] not matched; using fallback window.`);
        for (const p of ctx.pages()) {
            if (p !== page) await p.close();
        }
        await page.bringToFront();
        log.info('✓ Initial browser window cleanup completed. Preserved PVI Summary window.');

        try {
            // 3. Clients -> Customers
            await xp(page, `//a[contains(@class,'dropdown-toggle') and normalize-space()='Clients']`).click();
            await xp(page, `//ul[contains(@class,'dropdown-menu')]//a[normalize-space()='Customers']`).click();
            await waitForLoad(page, 15, log);
            await waitForAjaxIdle(page);
            log.info('✓ Navigated to Search Clients page.');

            // 4. search client
            await page.locator('#search-name').fill(createdClient);
            await page.locator('#search').click();
            await waitForAjaxIdle(page);
            await waitForLoad(page, 10, log);

            const clientRow = xp(page, `//table[@id='clientFiltertable']//tr[contains(.,${xpathLiteral(createdClient)})]`);
            if (!(await isVisibleWithin(clientRow, 10_000))) {
                throw new Error(`Search Clients failed: No row found matching CreatedClient: ${createdClient}`);
            }
            log.info(`Client found: ${createdClient}`);

            // 5. Edit client (new window)
            const clientEditBtn = xp(page, `//table[@id='clientFiltertable']//tr[contains(.,${xpathLiteral(createdClient)})]//button[contains(@class,'btn-edit')]`).first();
            const [editPage] = await Promise.all([ctx.waitForEvent('page', { timeout: 15_000 }), clientEditBtn.click()]);
            await editPage.waitForLoadState('domcontentloaded');
            await expect(editPage).toHaveTitle(/Edit/);
            await waitForAjaxIdle(editPage);
            log.info('✓ Switched to Edit Client window.');

            // 6. Address tab -> Access client portal (new window)
            await xp(editPage, `//a[@data-toggle='tab' and contains(normalize-space(),'Address/Contact details')]`).click();
            await waitForAjaxIdle(editPage);
            await xp(editPage, `//table[@id='addresses_table']//button[contains(@class,'btn-edit') or @data-original-title='Edit address']`).first().click();
            await waitForAjaxIdle(editPage);
            const accessPortal = xp(editPage, `//button[contains(@class,'btn-client-portal') or contains(.,'Access client portal')]`).first();
            await expect(accessPortal).toBeVisible();
            const [portal] = await Promise.all([ctx.waitForEvent('page', { timeout: 15_000 }), accessPortal.click()]);
            await portal.waitForLoadState('domcontentloaded');
            await expect(portal).toHaveTitle(/Customer Portal/);
            await waitForLoad(portal, 20, log);
            log.info('✓ Switched to Customer Portal window.');

            // 7. profile + continue
            await xp(portal, `//div[contains(@class,'card-grid')]//button[contains(@class,'option-card') and .//span[normalize-space()='Uday MS']]`).click();
            log.info('✓ Selected exact profile tile: [Uday MS]');
            await xp(portal, `//button[contains(@class,'btn-secondary') and .//span[contains(normalize-space(),'Continue with email ID')]]`).click();
            await waitForLoad(portal, 20, log);
            log.info('✓ Submitted Continue with email ID. Portal dashboard loaded.');

            // 8. My Assets -> Pressure Equipment
            await xp(portal, `//div[contains(@class,'dashboard-card') and .//div[normalize-space()='My Assets']]`).click();
            await waitForAjaxIdle(portal);
            await xp(portal, `//div[contains(@class,'card-body') and .//span[normalize-space()='Pressure Equipment']]`).click();
            await waitForLoad(portal, 20, log);
            log.info('✓ Opened Pressure Equipment asset registry.');

            // 9. filter asset and trigger Angular filter events
            const filter = xp(portal, `//input[@data-placeholder='Filter' or @placeholder='Filter']`).first();
            await filter.click();
            await filter.clear();
            await filter.fill(ASSET);
            await filter.evaluate((el, value) => {
                const input = el as HTMLInputElement;
                input.value = value;
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('keyup', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
            }, ASSET);
            await filter.press('Enter');
            await waitForAjaxIdle(portal);
            log.info(`Selected asset: ${ASSET}`);

            const assetRowXp = `//table[contains(@class,'mat-table')]//tr[contains(@class,'mat-row') and (contains(.,'${ASSET}') or contains(.,'as per test entry 1'))]`;
            // replaces hardWait(2): wait until the Angular datasource has refreshed the table
            if (!(await isVisibleWithin(xp(portal, assetRowXp).first(), 10_000))) {
                throw new Error(`Target asset [${ASSET}] row not found in Pressure Equipment table!`);
            }
            // 'View NCR' button, ignoring 'Download NCR'
            await xp(portal, `${assetRowXp}//button[contains(@class,'btn-view-ncr') or (contains(@class,'btn-ncr') and not(contains(@class,'btn-download')))]`).first().click();

            // 10. NCR dialog + comment boxes
            await expect(xp(portal, `//mat-dialog-container[contains(@class,'mat-dialog-container') and .//span[contains(normalize-space(),'Non-conformities')]]`)).toBeVisible();
            log.info('✓ Non-conformities dialog displayed. Waiting for NCR comment fields to load...');

            const comments = xpAll(portal, `//mat-dialog-container//textarea[contains(@class,'comments-input')]`);
            await expect(comments.nth(0)).toBeVisible();
            await expect(comments.nth(1)).toBeVisible();
            const boxCount = await comments.count();
            log.info(`Found NCR comment textboxes count: ${boxCount}`);
            if (boxCount < 2) throw new Error(`Expected at least 2 NCR comment textboxes, but found: ${boxCount}`);

            await comments.nth(0).clear();
            await comments.nth(1).clear();
            await comments.nth(0).fill('test');
            await comments.nth(1).fill('test');

            // (Selenium had these value assertions commented out; left disabled)
            // await expect(comments.nth(0)).toHaveValue('test');
            // await expect(comments.nth(1)).toHaveValue('test');

            // 11. submit
            const submit = xp(portal, `//mat-dialog-container//button[contains(@class,'update-btn') and contains(.,'Submit')]`);
            await expect(submit).toBeEnabled();
            await submit.click();
            await waitForAjaxIdle(portal);
            await waitForLoad(portal, 10, log);
            log.info('Non-conformity comments submitted successfully');
            log.info(`NCR comments updated and submitted successfully for asset ${ASSET}.`);
        } finally {
            // 12. close auxiliary windows, then back twice to Search Clients
            try {
                for (const p of ctx.pages()) {
                    if (p !== page) await p.close();
                }
                await page.bringToFront();
                await page.goBack({ waitUntil: 'domcontentloaded' });
                await waitForLoad(page, 10, log);
                await page.goBack({ waitUntil: 'domcontentloaded' });
                await waitForLoad(page, 10, log);
                log.info('✓ Navigated back twice. Browser focused on Search Clients window.');
            } catch (error) {
                log.error(`Error during final navigation back in Search Clients: ${error instanceof Error ? error.message : String(error)}`);
            }
        }
    }

    // =========================================================================
    // COPY / DOWNLOAD / EMAIL / AUDIT
    // =========================================================================

    async copySameCompany(pviRecordNo: string, reason: string): Promise<void> {
        this.deps.logger.info(`Executing Steps 3 & 4: Copy with Same Company Name for record: ${pviRecordNo}`);
        await this.copyDataSetButton(pviRecordNo).click();
        await expect(this.copyModalTitle).toBeVisible();
        await this.copyUnderstoodBtn.click();

        await expect(this.sameCompanyNameBtn).toBeVisible();
        await this.sameCompanyNameBtn.click();

        await expect(this.copyReasonInputField).toBeVisible();
        await this.copyReasonInputField.fill(reason);
        await this.copyProceedBtn.click();
        await waitForAjaxIdle(this.page);
        this.deps.logger.info(`Steps 3 & 4: Created copy under same company with reason: ${reason}`);
    }

    async copyDifferentCompany(pviRecordNo: string, clientName: string, clientAddress: string, requestedBy: string): Promise<void> {
        this.deps.logger.info(`Executing Step 5: Copy with Different Company Name for record: ${pviRecordNo}`);
        await this.copyDataSetButton(pviRecordNo).click();
        await expect(this.copyModalTitle).toBeVisible();
        await this.copyUnderstoodBtn.click();

        await expect(this.differentCompanyNameBtn).toBeVisible();
        await this.differentCompanyNameBtn.click();

        await expect(this.clientNameInput).toBeVisible();
        await this.clientNameInput.fill(clientName);
        await this.clientAddressInput.fill(clientAddress);
        await this.requestedByInput.fill(requestedBy);
        await this.companySubmitBtn.click();
        await waitForAjaxIdle(this.page);
        this.deps.logger.info(`Step 5: Created copy under different company: ${clientName}`);
    }

    async downloadRecord(pviRecordNo: string): Promise<void> {
        const log = this.deps.logger;
        log.info(`Executing Step 6: Download & Validate Endorsed Report for record: ${pviRecordNo}`);

        // 1. resolve identifier: PVI, then PVIRecordNo, then the argument
        let pviKey = await optionalEnvValue(this.deps, 'PVI');
        if (!pviKey) pviKey = await optionalEnvValue(this.deps, 'PVIRecordNo');
        if (!pviKey) pviKey = pviRecordNo.trim();
        expect(pviKey, 'PVI record number identifier could not be resolved from .env or method argument.').not.toBe('');

        // server replaces spaces in record numbers with underscores
        const sanitizedPrefix = pviKey.trim().replace(/ /g, '_');

        // 2/3/4. open dropdown, click the endorsed report option and catch the download
        await expect(this.downloadButton(pviRecordNo)).toBeVisible();
        await this.downloadButton(pviRecordNo).click();
        const option = this.downloadEndorsedReportOption(pviRecordNo);
        await expect(option).toBeVisible();

        // 5. wait for the PDF download (replaces the downloads-folder snapshot / polling)
        const [download] = await Promise.all([this.page.waitForEvent('download', { timeout: 50_000 }), option.click()]);
        await waitForAjaxIdle(this.page);

        const target = path.resolve(process.cwd(), 'Downloads', download.suggestedFilename());
        await fs.promises.mkdir(path.dirname(target), { recursive: true });
        await download.saveAs(target);

        const stat = await fs.promises.stat(target);
        expect(stat.size, `Downloaded PDF is empty or missing on disk: ${target}`).toBeGreaterThan(0);
        if (!download.suggestedFilename().includes(sanitizedPrefix)) {
            log.warn(`Downloaded file name '${download.suggestedFilename()}' does not contain '${sanitizedPrefix}'.`);
        }
        log.info(`✓ PDF downloaded successfully: ${download.suggestedFilename()} (${stat.size} bytes)`);

        // 6. extract text
        const pdfText = await this.extractPdfText(target);
        expect(pdfText, 'PDF text extraction returned null.').not.toBeNull();
        expect(pdfText.trim(), 'Extracted PDF text is empty.').not.toBe('');
        const normalized = pdfText.replace(/\s+/g, ' ').toLowerCase();

        // 7. required labels
        const missing: string[] = [];
        for (const label of REQUIRED_PDF_LABELS) {
            const clean = label.replace(/\s+/g, ' ').toLowerCase();
            if (normalized.includes(clean)) {
                log.info(`✓ Verified label: [${label}]`);
            } else {
                missing.push(label);
                log.error(`❌ Missing required label in PDF: [${label}]`);
            }
        }

        // 8. fail if ANY label is missing
        expect(
            missing,
            `PDF validation failed for record [${sanitizedPrefix}]. Missing ${missing.length} required label(s): ${missing.join(', ')}`
        ).toEqual([]);
        log.info(`✓ All ${REQUIRED_PDF_LABELS.length} required labels verified successfully in ${download.suggestedFilename()}`);
    }

    /**
     * NOTE: needs a PDF text extractor. Uses `pdf-parse@1.1.1` (npm i pdf-parse@1.1.1 && npm i -D @types/pdf-parse).
     * If FileUtility already has a PDF text method, call that here instead.
     */
    private async extractPdfText(filePath: string): Promise<string> {
        const { default: pdfParse } = await import('pdf-parse');
        const result = await pdfParse(await fs.promises.readFile(filePath));
        return result.text;
    }

    private async dismissSpecialInstructionsIfPresent(): Promise<void> {
        if (await isVisibleWithin(this.specialInstructionUnderstoodBtn, 3_000)) {
            await this.specialInstructionUnderstoodBtn.click();
        }
    }

    async emailDraftRecord(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Executing Step 7: Email Draft Record for record: ${pviRecordNo}`);
        await this.emailRecordAndReportButton(pviRecordNo).click();
        await this.emailDraftRecordItem.click();
        await this.dismissSpecialInstructionsIfPresent();
        await this.sendEmailSubmitBtn.click();
        await this.sendEmailSubmitBtn.waitFor({ state: 'hidden', timeout: 30_000 }).catch(() => undefined); // replaces Thread.sleep(5000)
        await waitForLoad(this.page, 10, this.deps.logger);
        this.deps.logger.info('Step 7: Draft Record email dispatched.');
    }

    async emailDraftReport(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Executing Step 8: Email Draft Report for record: ${pviRecordNo}`);
        await this.emailRecordAndReportButton(pviRecordNo).click();
        await this.emailDraftReportItem.click();
        await this.dismissSpecialInstructionsIfPresent();
        await expect(this.sendEmailSubmitBtn).toBeVisible();
        await this.sendEmailSubmitBtn.click();
        await expect(this.sendEmailSubmitBtn).toBeHidden({ timeout: 30_000 });
        await waitForLoad(this.page, 10, this.deps.logger);
        this.deps.logger.info('Step 8: Draft Report email dispatched.');
    }

    async emailClientDeclaration(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Executing Step 9: Email Client Declaration for record: ${pviRecordNo}`);
        await this.emailRecordAndReportButton(pviRecordNo).click();
        await this.emailClientDeclarationItem.click();
        await this.dismissSpecialInstructionsIfPresent();
        await this.sendEmailSubmitBtn.click();
        await this.sendEmailSubmitBtn.waitFor({ state: 'hidden', timeout: 30_000 }).catch(() => undefined);
        await waitForLoad(this.page, 10, this.deps.logger);
        this.deps.logger.info('Step 9: Client Declaration email dispatched.');
    }

    async verifyAuditTrail(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Executing Step 10: Verify Audit Trail child tab for record: ${pviRecordNo}`);
        const [child] = await Promise.all([
            this.page.context().waitForEvent('page', { timeout: 15_000 }),
            this.auditTrailButton(pviRecordNo).click(),
        ]);
        await child.waitForLoadState('domcontentloaded');
        const title = await child.title();
        if (!title.toLowerCase().includes('audit')) {
            throw new Error(`Child window title validation failed. Current title: ${title}`);
        }
        await child.close();
        await this.page.bringToFront();
        await waitForAjaxIdle(this.page);
        this.deps.logger.info('Step 10: Child window audit verified and closed.');
    }

    async verifyActivityHistory(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Executing Step 11: Verify Activity History popup for record: ${pviRecordNo}`);
        await this.activityHistoryButton(pviRecordNo).click();
        await expect(this.activityHistoryModalContent).toBeVisible();
        await this.activityHistoryCloseBtn.click();
        await waitForAjaxIdle(this.page);
        this.deps.logger.info('Step 11: Activity History popup verified and closed.');
    }

    async emailExternally(pviRecordNo: string, reason: string): Promise<void> {
        this.deps.logger.info(`Executing Step 12: Change status to Emailed Externally for record: ${pviRecordNo}`);
        await this.emailExternallyButton(pviRecordNo).click();
        await this.emailExternallyReasonInput.fill(reason);
        await this.emailExternallySubmitBtn.click();
        await expect(this.emailExternallySubmitBtn).toBeHidden();
        await waitForLoad(this.page, 10, this.deps.logger);
        this.deps.logger.info(`Step 12: Record marked as Emailed Externally with reason: ${reason}`);
    }

    async executeRTPostCompletionWorkflow(pviRecordNo: string): Promise<void> {
        this.deps.logger.info(`Starting Full Post-Completion Validation Flow for Record: ${pviRecordNo}`);
        await this.reviewRecord(pviRecordNo);
        await this.readyToSign();
        await this.signReport(pviRecordNo);
        await this.readyToEmail();
        await this.copySameCompany(pviRecordNo, 'test');
        await this.copyDifferentCompany(pviRecordNo, 'OMS', 'Bangalore 123 #', 'Uday');
        await this.emailDraftRecord(pviRecordNo);
        await this.emailDraftReport(pviRecordNo);
        await this.emailClientDeclaration(pviRecordNo);
        await this.readyToInvoice();
        await this.verifyAuditTrail(pviRecordNo);
        await this.verifyActivityHistory(pviRecordNo);
        await this.downloadRecord(pviRecordNo);
        this.deps.logger.info(`Finished Full Post-Completion Validation Flow for Record: ${pviRecordNo}`);
    }
}