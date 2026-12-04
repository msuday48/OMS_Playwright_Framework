// pages/Assets/PressureEquipment.ts
import { expect, type Locator, type Page } from '@playwright/test';
import { RandomDataUtil } from '../../utils/dataGenerator';
import type { OmsPageServices } from '../common/pageServices';

/** All locators for the Client Assets > Pressure equipment screens, bound to one Page. */
function buildLocators(page: Page) {
    // Selenium picks the FIRST XPath match; .first() keeps that behaviour under Playwright strict mode.
    const xp = (selector: string): Locator => page.locator(`xpath=${selector}`).first();

    return {
        newButton: xp(`//button[normalize-space()='New']`),
        popupYesButton: xp(`//button[text()='Yes']`),

        // Form fields
        ownerName: xp(`//input[@id='companyName']`),
        ownerAddress: xp(`//input[@id='companyAddress']`),
        contactPerson: xp(`//input[@id='requestedBy']`),
        peDescription: xp(`//input[@id='plantDescription']`),
        peStatus: xp(`//input[@id='condition']`),
        identification: xp(`//input[@id='identification']`),
        siteLocation: xp(`//input[@id='siteLocation']`),
        gpsCoordinates: xp(`//input[@id='gpsCordinates']`),
        ownersAssetNo: xp(`//input[@id='ownerAssetNo']`),
        regulatoryRegNo: xp(`//input[@id='registrationNo']`),

        // Dates
        applicationDateField: xp(`//input[@id='regApplicationDate']`),
        registrationDateField: xp(`//input[@id='registrationDate']`),
        renewalDateNotApplicable: xp(`//input[@id='check-regRenewalDate']`),
        calendarToday: xp(`//a[contains(@class,'ui-state-highlight')]`),
        calendarFirstDay: xp(`//table[@class='ui-datepicker-calendar']//td[not(contains(@class,'ui-datepicker-other-month'))]/a[text()='1']`),
        datepickerNext: xp(`//a[@data-handler='next'] | //span[text()='Next']`),

        // Manufacturer & design
        manufacturer: xp(`//input[@id='manufacturer']`),
        manufacturerSN: xp(`//input[@id='manufacturerSN']`),
        manufacturedDate: xp(`//input[@id='manufacturingDate']`),
        designCodeInput: xp(`//div[@id='designCodeSelect']//input`),
        designApprovalNo: xp(`//input[@id='designApprovalNo']`),
        primaryContentInput: xp(`//div[@id='primaryContentSelect']//input`),
        contentClassInput: xp(`//div[@id='contentClassSelect']//input`),

        // Specs
        designPressure: xp(`//input[@id='designPressure']`),
        workingPressure: xp(`//input[@id='workingPressure']`),
        designTemperature: xp(`//input[@id='designTemp']`),
        operatingTemperature: xp(`//input[@id='operatingTemp']`),
        equipmentDiameter: xp(`//input[@id='equiptmentDiameter']`),
        heightLength: xp(`//input[@id='heightOrLength']`),
        volume: xp(`//input[@id='volume']`),
        expansiveEnergy: xp(`//input[@id='expansiveEnergy']`),
        modExpansiveEnergy: xp(`//input[@id='modExpansiveEnergy']`),

        // Materials & thickness
        shellMaterialInput: xp(`//div[@id='shellMaterialSelect']//input`),
        tubeMaterialInput: xp(`//div[@id='tubeMaterialSelect']//input`),
        designShellThickness: xp(`//input[@id='designShellThickness']`),
        designHeadThickness: xp(`//input[@id='designHeadThickness']`),
        designTubeThickness: xp(`//input[@id='designTubeThickness']`),
        tubeDiameterField: xp(`//input[@id='tubeDiameter']`),

        chooseFrequency: xp(`//span[contains(@id,'inspectionFrequencyExternal')]`),
        chooseFrequencyOption: xp(`//li[contains(@id,'inspectionFrequencyExternal') and contains(text(),'Life time')]`),
        chooseFrequencyInternal: xp(`//span[contains(@id,'inspectionFrequencyInternal')]`),
        chooseFrequencyOptionInternal: xp(`//ul[contains(@class,'select2-results__options') and not(contains(@style,'display: none'))]//li[contains(text(),'Life time')]`),

        // Hazard & inspection
        hazardLevelInput: xp(`//div[@id='hazardLevelSelect']//input`),
        otherInformation: xp(`//textarea[@id="otherInformation"]`),
        inspectionSpecificationInput: xp(`//div[@id='inspectionSpecificationSelect']//input`),
        inspectionStandardInput: xp(`//div[@id='inspectionStandardSelect']//input`),
        inspectionStandardOption: xp(`//label[contains(.,'Inspection standard')]/ancestor::div[contains(@class,'form-group')]//div[@id='inspectionStandardSelect']//div[contains(@class,'ms-res-item')][1]`),
        saveButton: xp(`//button[@data-id="updateAsset"]`),

        // Dropdown suggestions
        activeAutocompleteOption: xp(`//ul[contains(@class,'ui-autocomplete') and not(contains(@style,'display: none'))]//li[1]`),
        activeMagicSuggestOption: xp(`//div[contains(@class,'ms-res-ctn') and not(contains(@style,'display: none'))]//div[contains(@class,'ms-res-item')][1]`),

        // Inspection records
        lastInspectionDate: page.locator('#lastInspectionDate'),
        reportTypeDropdown: page.locator('#reportType'),
        reportNoField: page.locator('#reportNo'),
        nextInternalInspectionDate: page.locator('#nextInternalInspectionDate'),
        nextExternalInspectionDate: page.locator('#nextExternalInspectionDate'),
        inspectionDocumentInput: page.locator('#inspectionDocument'),
        saveInspectionButton: page.locator('#updateInspectioRecord'),
        clearInspectionButton: page.locator('#clearValue'),

        // Calibration records
        calibrationDateField: page.locator('#calibrationDate'),
        select2AuxiliaryContainer: xp(`//span[@id='select2-auxiliaryItem-container']/ancestor::span[contains(@class,'select2-container')]`),
        select2SearchField: page.locator('input.select2-search__field').first(),
        selectedAuxOption: xp(`//li[contains(@class,'select2-results__option') and contains(normalize-space(),'Pressure gauge')]`),
        reportNoCalField: page.locator('#reportNoCal'),
        calibrationDocumentInput: page.locator('#calibrationDocument'),
        nextDueDateField: page.locator('#nextDueDate'),
        saveCalibrationButton: page.locator('#updateCalibrationRecord'),

        // Design & registration records
        regRegistrationNoField: page.locator('#regRegistrationNo'),
        applicationDateInput: page.locator('#applicationDate'),
        regRegistrationDateInput: page.locator('#regRegistrationDate'),
        renewalDateInput: page.locator('#renewalDate'),
        checkApplicationDate: page.locator('#check-applicationDate'),
        checkRegRegistrationDate: page.locator('#check-regRegistrationDate'),
        checkRenewalDate: page.locator('#check-renewalDate'),
        regNoDocumentInput: page.locator('#regNoDocument'),
        saveRegNoButton: page.locator('#updateRegNoRecord'),
        clearRegNoButton: page.locator('#clearValueReg'),

        // Asset list (first OMS ID after save)
        firstOmsId: xp(`//table[@id='example']/tbody/tr[1]/td[1]`),
        toast: page.locator('.toast-message').first(),
    };
}
type PressureEquipmentLocators = ReturnType<typeof buildLocators>;

export class PressureEquipment {
    private static readonly UPLOAD_FILE = 'FeSteel600.pdf';

    /** Window that holds the asset register list (where the New button lives). */
    private readonly mainPage: Page;
    /** Window currently being driven: the register list at first, the "Client assets" window after createNewAsset(). */
    private page: Page;
    private l: PressureEquipmentLocators;
    private readonly deps: OmsPageServices;

    constructor(page: Page, deps: OmsPageServices) {
        this.mainPage = page;
        this.page = page;
        this.deps = deps;
        this.l = buildLocators(page);
    }

    // ========================= HELPERS =========================

    /**
     * Click the field, type a space to trigger the jQuery UI autocomplete, pick the first suggestion.
     * Like the Selenium helper, a miss is logged and the flow continues (some fields have no suggestions).
     */
    private async selectFirstAutocomplete(field: Locator, fieldName: string): Promise<void> {
        try {
            await field.click();
            await field.fill('');
            await field.pressSequentially(' ');
            await this.l.activeAutocompleteOption.waitFor({ state: 'visible', timeout: 5_000 });
            await this.l.activeAutocompleteOption.click();
            this.deps.logger.info(`✅ Selected ${fieldName}`);
        } catch {
            this.deps.logger.warn(`❌ Failed selecting ${fieldName}`);
        }
    }

    private async selectFirstMagicSuggest(field: Locator, text: string, fieldName: string): Promise<void> {
        try {
            await field.click();
            await field.pressSequentially(text);
            await this.l.activeMagicSuggestOption.waitFor({ state: 'visible', timeout: 5_000 });
            await this.l.activeMagicSuggestOption.click();
            this.deps.logger.info(`✅ MS Selected: ${fieldName}`);
        } catch {
            this.deps.logger.warn(`❌ MS Failed: ${fieldName}`);
        }
    }

    /** ActionDriver.enterTextUsingJS equivalent: set the value and fire input/change. */
    private async setValueViaJs(field: Locator, value: string): Promise<void> {
        await field.evaluate((el, v) => {
            const input = el as HTMLInputElement;
            input.value = v;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }, value);
    }

    /** Opens the datepicker, pages forward 12 months and picks day 1. */
    private async selectNextYearDate(field: Locator): Promise<void> {
        await field.click();
        await expect(this.l.datepickerNext).toBeVisible();
        for (let i = 0; i < 12; i++) {
            await this.l.datepickerNext.click();
        }
        await this.l.calendarFirstDay.click();
    }

    private async pickToday(field: Locator): Promise<void> {
        await field.click();
        await this.l.calendarToday.click();
    }

    // ========================= MAIN METHOD =========================

    /** Clicks New, follows the "Client assets" window that opens, and fills the asset form. */
    async createNewAsset(): Promise<void> {
        const log = this.deps.logger;
        const main = buildLocators(this.mainPage);

        const [child] = await Promise.all([
            this.mainPage.context().waitForEvent('page', { timeout: 30_000 }),
            (async () => {
                await main.newButton.click();
                await main.popupYesButton.click();
            })(),
        ]);
        await child.waitForLoadState('domcontentloaded');
        await expect(child).toHaveTitle(/Client assets/);
        this.page = child;
        this.l = buildLocators(child);
        log.info('[PRESSURE EQUIPMENT] Switched to "Client assets" window.');

        const l = this.l;
        const clientName = (await this.deps.env.requiredEnvValue('CreatedClient')).trim();
        await l.ownerName.click();
        await l.ownerName.fill('');
        await l.ownerName.pressSequentially(clientName);

        await this.selectFirstAutocomplete(l.ownerAddress, 'Address');
        await l.contactPerson.click();
        await l.peDescription.fill('test');

        await this.selectFirstAutocomplete(l.peStatus, 'Status');
        await this.selectFirstAutocomplete(l.identification, 'Identification');
        await this.selectFirstAutocomplete(l.siteLocation, 'Site');
        await this.selectFirstAutocomplete(l.gpsCoordinates, 'GPS');
        await this.selectFirstAutocomplete(l.ownersAssetNo, 'Asset No');

        await l.regulatoryRegNo.fill(RandomDataUtil.getNumericString(3));

        await this.pickToday(l.applicationDateField);
        await this.pickToday(l.registrationDateField);
        await l.renewalDateNotApplicable.click();

        await this.selectFirstAutocomplete(l.manufacturer, 'Mfg');
        await this.selectFirstAutocomplete(l.manufacturerSN, 'SN');
        await this.selectFirstAutocomplete(l.manufacturedDate, 'Mfg Date');

        await this.selectFirstMagicSuggest(l.designCodeInput, '12', 'Design Code');
        await this.selectFirstAutocomplete(l.designApprovalNo, 'Approval No');

        await this.selectFirstMagicSuggest(l.primaryContentInput, 'a', 'Primary Content');
        await this.selectFirstMagicSuggest(l.contentClassInput, 'a', 'Content Class');

        await l.designPressure.fill('1234.56');
        await l.workingPressure.fill('1000.00');

        await this.selectFirstAutocomplete(l.designTemperature, 'Design Temp');
        await this.selectFirstAutocomplete(l.operatingTemperature, 'Op Temp');

        await l.equipmentDiameter.fill('1200.00');
        await l.heightLength.fill('3000.00');
        await this.setValueViaJs(l.volume, '5000.00');
        await this.setValueViaJs(l.expansiveEnergy, '1500.50');
        await this.setValueViaJs(l.modExpansiveEnergy, '1500.50');

        await this.selectFirstMagicSuggest(l.shellMaterialInput, 'test', 'Shell Material');
        await this.selectFirstMagicSuggest(l.tubeMaterialInput, 'test', 'Tube Material');

        await l.designShellThickness.fill('112.50');
        await l.designHeadThickness.fill('015.00');
        await l.designTubeThickness.fill('500.00');
        await l.tubeDiameterField.fill('401.00');

        await this.selectFirstMagicSuggest(l.hazardLevelInput, 'level', 'Hazard Level');
        await l.otherInformation.fill('Not Applicable');

        await this.selectFirstMagicSuggest(l.inspectionSpecificationInput, 'test', 'Spec');
        await this.selectFirstMagicSuggest(l.inspectionStandardInput, 'test', 'Standard');
        await l.inspectionStandardOption.click();

        await l.chooseFrequency.click();
        await l.chooseFrequencyOption.click();
        await l.chooseFrequencyInternal.click();
        await l.chooseFrequencyOptionInternal.click();
    }

    // ========================= EXTENDED FUNCTIONAL METHODS =========================

    async processInspectionRecords(): Promise<void> {
        const l = this.l;
        for (let i = 0; i < 2; i++) {
            await this.pickToday(l.lastInspectionDate);

            await l.reportTypeDropdown.selectOption({ label: 'External + Internal' });
            await this.selectFirstAutocomplete(l.reportNoField, 'Inspection Report No');

            await this.deps.fileUtils.uploadFile(l.inspectionDocumentInput, PressureEquipment.UPLOAD_FILE);

            await this.selectNextYearDate(l.nextInternalInspectionDate);
            await this.selectNextYearDate(l.nextExternalInspectionDate);

            // first pass exercises Clear, second pass saves
            if (i === 0) {
                await l.clearInspectionButton.click();
            } else {
                await l.saveInspectionButton.click();
            }
        }
        this.deps.logger.info('✅ INSPECTION RECORDS LIFECYCLE VERIFIED');
    }

    async processCalibrationRecords(): Promise<void> {
        const l = this.l;
        // Replaces hardWait(2): let the previous save toast go so a normal click gets focus
        await l.toast.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => undefined);

        await l.calibrationDateField.click();
        await expect(l.calendarToday).toBeVisible();
        await l.calendarToday.click();

        await l.select2AuxiliaryContainer.click();
        await expect(l.select2SearchField).toBeVisible();
        await l.select2SearchField.pressSequentially('Pressure gauge');
        await l.selectedAuxOption.click();

        await this.selectFirstAutocomplete(l.reportNoCalField, 'Calibration Document No.');
        await this.deps.fileUtils.uploadFile(l.calibrationDocumentInput, PressureEquipment.UPLOAD_FILE);

        await this.selectNextYearDate(l.nextDueDateField);
        await l.saveCalibrationButton.click();
        this.deps.logger.info('✅ CALIBRATION, TEST & OTHER RECORDS PROCESSED');
    }

    /** Fills design/registration records, saves the asset and stores its OMS ID as PviAssetSection2 in .env. */
    async processDesignAndRegistrationRecords(): Promise<string> {
        const l = this.l;

        await this.fillDesignFields();

        await l.checkApplicationDate.click();
        await l.checkRegRegistrationDate.click();
        await l.checkRenewalDate.click();

        await l.checkApplicationDate.click();
        await l.checkRegRegistrationDate.click();
        await l.checkRenewalDate.click();

        await this.fillDesignFields();

        await this.deps.fileUtils.uploadFile(l.regNoDocumentInput, PressureEquipment.UPLOAD_FILE);
        await l.clearRegNoButton.click();

        await this.fillDesignFields();
        await l.saveRegNoButton.click();
        this.deps.logger.info('DESIGN & REGISTRATION RECORDS COMPLETED');

        await l.saveButton.click();
        try {
            await this.page.waitForLoadState('domcontentloaded', { timeout: 10_000 });
        } catch {
            this.deps.logger.info('[PRESSURE EQUIPMENT] Page load not reached within 10s, continuing.');
        }
        this.deps.logger.info('ASSET CREATED SUCCESSFULLY');

        await expect(l.firstOmsId).toBeVisible({ timeout: 10_000 });
        const firstOmsId = ((await l.firstOmsId.innerText()) ?? '').trim();
        await this.deps.fileUtils.writeToEnvFile('PviAssetSection2', firstOmsId);
        return firstOmsId;
    }

    private async fillDesignFields(): Promise<void> {
        const l = this.l;
        await l.regRegistrationNoField.fill(`${RandomDataUtil.getNumericString(3)}@`);
        await this.pickToday(l.applicationDateInput);
        await this.pickToday(l.regRegistrationDateInput);
        await this.selectNextYearDate(l.renewalDateInput);
    }
}