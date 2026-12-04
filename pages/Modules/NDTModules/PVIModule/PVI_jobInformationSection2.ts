// pages/Modules/NDTModules/PVIModule/PVI_jobInformationSection2.ts
import { expect, type Locator, type Page } from '@playwright/test';
import { xpathLiteral } from '../../../../utils/xpath';
import type { OmsPageServices } from '../../../common/pageServices';
import {
    addDays,
    formatDmy,
    isVisibleWithin,
    pickDatepickerDate,
    waitForAjaxIdle,
    waitForLoad,
    xp,
} from './pviCommon';

export class PVI_jobInformationSection2 {
    private readonly page: Page;
    private readonly deps: OmsPageServices;

    /** Values entered on this page, validated later against the Client Assets edit page. */
    private readonly expectedData = new Map<string, string>();

    // Section 2 form
    private readonly serialnoInput: Locator;
    private readonly mainInspectorDropdown: Locator;
    private readonly mainInspectorPlaceholder: Locator;
    private readonly externalPersonnelOption: Locator;
    private readonly saveAndContinueBtn: Locator;

    // Regulatory Plant Registration
    private readonly regulatoryAccordionHeading: Locator;
    private readonly registrationNoInput: Locator;
    private readonly regApplicationDateInput: Locator;
    private readonly registrationDateInput: Locator;
    private readonly regRenewalDateInput: Locator;
    private readonly checkRegRenewalDate: Locator;

    // Safety PRV data
    private readonly prvAccordionHeading: Locator;
    private readonly prvManufacturerInput: Locator;
    private readonly prvIdInput: Locator;
    private readonly prvModelInput: Locator;
    private readonly prvSizeInput: Locator;
    private readonly prvSetPressureInput: Locator;
    private readonly prvSetPressureUnit: Locator;
    private readonly calibrationDateInput: Locator;
    private readonly updateAssetCheckbox: Locator;

    // Navigation / asset register
    private readonly assetMenu: Locator;
    private readonly clientAssetsRegisterSubMenu: Locator;
    private readonly pressureEquipmentOption: Locator;
    private readonly moreFilterBtn: Locator;
    private readonly omsIdSearchInput: Locator;
    private readonly searchAssetBtn: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;

        this.serialnoInput = page.locator('#serialNo');
        this.mainInspectorDropdown = page.locator('#select2-testPersonal1-container');
        this.mainInspectorPlaceholder = xp(page, `//span[normalize-space()="Choose Personnel"]`);
        this.externalPersonnelOption = xp(page, `//li[contains(@class, 'select2-results__option') and contains(text(), 'External personnel')]`);
        this.saveAndContinueBtn = page.locator('#next_form').first();

        this.regulatoryAccordionHeading = xp(page, `//a[@href='#regulatoryRegistrationCollapse']`);
        this.registrationNoInput = page.locator('#registrationNo');
        this.regApplicationDateInput = page.locator('#regApplicationDate');
        this.registrationDateInput = page.locator('#registrationDate');
        this.regRenewalDateInput = page.locator('#regRenewalDate');
        this.checkRegRenewalDate = page.locator('#check-regRenewalDate');

        this.prvAccordionHeading = xp(page, `//a[@href='#prvDataModalCollapse']`);
        this.prvManufacturerInput = page.locator('#prvManufacturer0');
        this.prvIdInput = page.locator('#prvId0');
        this.prvModelInput = page.locator('#prvModel0');
        this.prvSizeInput = page.locator('#prvSize0');
        this.prvSetPressureInput = page.locator('#prvSetPressure0');
        this.prvSetPressureUnit = page.locator('#prvSetPressureUnit0');
        this.calibrationDateInput = page.locator('#calibrationDate0');
        this.updateAssetCheckbox = page.locator('#updateAsset');

        this.assetMenu = xp(page, `//a[contains(@class,'dropdown-toggle') and contains(text(),'Asset')]`);
        this.clientAssetsRegisterSubMenu = xp(page, `//a[contains(@class,'dropdown-toggle') and contains(text(),'Client assets register')]`);
        this.pressureEquipmentOption = xp(page, `//a[contains(@href,'/oms/clientAssetCntrl') and contains(text(),'Pressure equipment')]`);
        this.moreFilterBtn = page.locator('#moreFilter');
        this.omsIdSearchInput = page.locator('#omsId');
        this.searchAssetBtn = page.locator('#next_form').first();
    }

    // ==================== WORKFLOW METHODS ====================

    async serialno(): Promise<void> {
        const assetSerialNo = (await this.deps.env.requiredEnvValue('PviAssetSection2')).trim();
        // Typed key-by-key so the serial-number autocomplete fires
        await this.serialnoInput.click();
        await this.serialnoInput.fill('');
        await this.serialnoInput.pressSequentially(assetSerialNo, { delay: 30 });

        const dynamicOption = xp(this.page, `(//div[contains(normalize-space(text()),${xpathLiteral(assetSerialNo)})])[1]`);
        await dynamicOption.click();
    }

    /** Select Main Inspector (Select2). Playwright re-resolves the element, so no stale-element retry loop is needed. */
    async mainInspector(): Promise<void> {
        await this.mainInspectorDropdown.click();
        // Replaces Thread.sleep(5000): wait for the Select2 list to render
        await expect(this.mainInspectorPlaceholder).toBeVisible({ timeout: 15_000 });
        try {
            await this.mainInspectorPlaceholder.click({ timeout: 5_000 });
        } catch {
            // Selenium fallback was clickUsingJS
            await this.mainInspectorPlaceholder.evaluate((el) => (el as HTMLElement).click());
        }
        await this.externalPersonnelOption.click();
    }

    async fillRegulatoryPlantRegistration(): Promise<void> {
        this.deps.logger.info('Filling Regulatory Plant Registration details...');
        await this.expandAccordionSafely(this.regulatoryAccordionHeading, this.registrationNoInput);

        await this.registrationNoInput.fill('pvi asset');
        this.expectedData.set('Regulatory reg. No.', 'pvi asset');

        const today = new Date();
        const nextWeek = addDays(today, 7);

        await pickDatepickerDate(this.page, this.regApplicationDateInput, today);
        this.expectedData.set('Application date', formatDmy(today));

        await pickDatepickerDate(this.page, this.registrationDateInput, today);
        this.expectedData.set('Registration date', formatDmy(today));

        // Uncheck 'Not Applicable' if renewal date is disabled
        if (await this.checkRegRenewalDate.isChecked()) {
            await this.checkRegRenewalDate.click();
        }
        await pickDatepickerDate(this.page, this.regRenewalDateInput, nextWeek);
        this.expectedData.set('Renewal date', formatDmy(nextWeek));
    }

    async fillSafetyPRVData(): Promise<void> {
        this.deps.logger.info('Filling Safety PRV Data...');
        await this.expandAccordionSafely(this.prvAccordionHeading, this.prvManufacturerInput);

        this.expectedData.set('PRV manufacturer', await this.triggerAndSelectFirstAutocomplete(this.prvManufacturerInput, 'A'));
        this.expectedData.set('PRV ID (Serial No)', await this.triggerAndSelectFirstAutocomplete(this.prvIdInput, '1'));
        this.expectedData.set('PRV model', await this.triggerAndSelectFirstAutocomplete(this.prvModelInput, 'M'));
        this.expectedData.set('PRV size', await this.triggerAndSelectFirstAutocomplete(this.prvSizeInput, '1'));

        // Set pressure has strict 4-digit 2-decimal UI validation (0000.00)
        await this.prvSetPressureInput.fill('1000.00');
        await this.prvSetPressureUnit.selectOption({ value: 'kPa' }); // a unit must be selected so the form saves
        this.expectedData.set('Set pressure', '1000.00');

        const today = new Date();
        await pickDatepickerDate(this.page, this.calibrationDateInput, today);
        this.expectedData.set('Calibration date', formatDmy(today));
    }

    async ensureUpdatePEChecked(): Promise<void> {
        this.deps.logger.info("Ensuring 'Add / update PE register' is checked.");
        if (!(await this.updateAssetCheckbox.isChecked())) {
            await this.updateAssetCheckbox.click();
        }
    }

    printPipeSeparatedData(): void {
        const output = Array.from(this.expectedData.entries())
            .map(([k, v]) => `${k}=${v}`)
            .join(' | ');
        this.deps.logger.info(`Captured Section 2 Test Data: \n${output}`);
    }

    async navigateToPressureEquipment(): Promise<void> {
        this.deps.logger.info('Navigating to Asset -> Client assets register -> Pressure equipment');
        await this.assetMenu.click();
        await expect(this.clientAssetsRegisterSubMenu).toBeVisible();
        await this.clientAssetsRegisterSubMenu.click();
        await expect(this.pressureEquipmentOption).toBeVisible();
        await this.pressureEquipmentOption.click();
        await waitForLoad(this.page, 15, this.deps.logger);
    }

    /** Searches the asset and opens its Edit page. The edit page opens in a new window, which is returned. */
    async searchAndOpenAsset(): Promise<Page> {
        const targetOmsId = await this.resolveAssetId();
        this.deps.logger.info(`Searching for Pressure Equipment Asset ID: ${targetOmsId}`);

        await this.moreFilterBtn.click();
        await expect(this.omsIdSearchInput).toBeVisible();
        await this.omsIdSearchInput.fill(targetOmsId);
        await this.searchAssetBtn.click();
        await waitForAjaxIdle(this.page);

        const editAssetBtn = xp(
            this.page,
            `//table[contains(@class,'dataTable')]//tbody//tr[td[contains(normalize-space(), ${xpathLiteral(targetOmsId)})]]//button[contains(@class,'btn-edit')]`
        );

        const [childPage] = await Promise.all([this.page.context().waitForEvent('page'), editAssetBtn.click()]);
        return childPage;
    }

    /** Compares every captured value with the Client Assets edit page, then closes that window. */
    async validateClientAsset(childPage: Page): Promise<void> {
        try {
            await childPage.waitForLoadState('domcontentloaded');
            await expect(childPage).toHaveTitle(/Client assets/);
            this.deps.logger.info('========== PVI CLIENT ASSET VALIDATION ==========');

            const validationMap: Record<string, string> = {
                'Regulatory reg. No.': '#registrationNo',
                'Application date': '#regApplicationDate',
                'Registration date': '#registrationDate',
                'Renewal date': '#regRenewalDate',
                'PRV manufacturer': '#prvManufacturer0',
                'PRV ID (Serial No)': '#prvId0',
                'PRV model': '#prvModel0',
                'PRV size': '#prvSize0',
                'Set pressure': '#prvSetPressure0',
                'Calibration date': '#calibrationDate0',
            };

            const failures: string[] = [];
            for (const [fieldName, expectedRaw] of this.expectedData.entries()) {
                const selector = validationMap[fieldName];
                if (!selector) continue;

                const field = childPage.locator(selector);
                await expect(field).toBeVisible();
                const actual = ((await field.getAttribute('value')) ?? '').trim();
                const expected = expectedRaw.trim();

                if (actual.toLowerCase() === expected.toLowerCase()) {
                    this.deps.logger.info(`PASS | ${fieldName} | Expected: ${expected} | Actual: ${actual}`);
                } else {
                    this.deps.logger.error(`FAIL | ${fieldName} | Expected: ${expected} | Actual: ${actual}`);
                    failures.push(fieldName);
                }
            }
            this.deps.logger.info('================================================');

            if (failures.length > 0) {
                throw new Error(`Client Asset fields failed validation: ${failures.join(', ')}. Check the logs for details.`);
            }
            this.deps.logger.info('RESULT: ALL FIELD CHECKS PASSED.');
        } finally {
            this.deps.logger.info('Closing Client Assets window and returning to parent window.');
            await childPage.close();
            await this.page.bringToFront();
        }
    }

    /** Primary orchestrator, same order as the Selenium flow. */
    async completeSection2AndValidate(): Promise<void> {
        await this.serialno();
        await this.mainInspector();
        await this.fillRegulatoryPlantRegistration();
        await this.fillSafetyPRVData();
        await this.ensureUpdatePEChecked();
        this.printPipeSeparatedData();

        await waitForLoad(this.page, 15, this.deps.logger);

        await this.navigateToPressureEquipment();
        const childPage = await this.searchAndOpenAsset();
        await this.validateClientAsset(childPage);
        // Kept as-is from Selenium: #next_form on the register page is the search button; Section 3 later walks back.
        await this.saveAndContinueBtn.click();
    }

    // ==================== HELPERS ====================

    private async expandAccordionSafely(heading: Locator, firstFieldInside: Locator): Promise<void> {
        const ariaExpanded = await heading.getAttribute('aria-expanded');
        if (ariaExpanded === null || ariaExpanded.toLowerCase() === 'false') {
            await heading.click();
            await expect(firstFieldInside).toBeVisible(); // replaces hardWait(1) for the CSS animation
        }
    }

    private async triggerAndSelectFirstAutocomplete(input: Locator, triggerChar: string): Promise<string> {
        await input.click();
        await input.fill('');
        await input.pressSequentially(triggerChar);

        const suggestion = xp(
            this.page,
            `//ul[contains(@class,'ui-autocomplete') and not(contains(@style,'display: none'))]//li[contains(@class,'ui-menu-item')][1]`
        );
        if (await isVisibleWithin(suggestion, 5_000)) {
            await suggestion.click();
        } else {
            this.deps.logger.warn(`Autocomplete suggestion did not appear for trigger '${triggerChar}'. Proceeding with typed value.`);
        }
        return (await input.inputValue()).trim();
    }

    /** PviAssetSection2, falling back to OmsId (what the original log message intended). */
    private async resolveAssetId(): Promise<string> {
        let assetId = '';
        try {
            assetId = (await this.deps.env.requiredEnvValue('PviAssetSection2')).trim();
        } catch {
            this.deps.logger.info("Property 'PviAssetSection2' not found. Falling back to 'OmsId'.");
        }
        if (!assetId) {
            assetId = (await this.deps.env.requiredEnvValue('OmsId')).trim();
        }
        return assetId;
    }
}