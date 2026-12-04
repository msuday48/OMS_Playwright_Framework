// pages/Modules/NDTModules/PVIModule/PVI_TimeAndCostingSection7.ts
import { expect, type Locator, type Page } from '@playwright/test';
import type { OmsPageServices } from '../../../common/pageServices';
import { PVI_CurrentRecordTracker } from './PVI_CurrentRecordTracker';
import { isVisibleWithin, waitForLoad, xp } from './pviCommon';

export class PVI_TimeAndCostingSection7 {
    private readonly page: Page;
    private readonly deps: OmsPageServices;
    private readonly tracker: PVI_CurrentRecordTracker;

    private incompleteRecordFound = true;
    private withheldRecordFound = true;

    private readonly timeCostCoveredInInput: Locator;
    private readonly startDateCalendarBtn: Locator;
    private readonly travelStartDateCalendarBtn: Locator;
    private readonly jobStartDateCalendarBtn: Locator;
    private readonly jobEndDateCalendarBtn: Locator;
    private readonly travelEndDateCalendarBtn: Locator;
    private readonly travelStartTimeDropdown: Locator;
    private readonly jobStartTimeDropdown: Locator;
    private readonly jobEndTimeDropdown: Locator;
    private readonly travelEndTimeDropdown: Locator;
    private readonly siteDelayHoursDropdown: Locator;
    private readonly siteDelayReasonTextarea: Locator;
    private readonly notesForOfficeUseTextarea: Locator;
    private readonly nonConformities: Locator;
    private readonly repairTestHoursDropdown: Locator;
    private readonly consumablesInput: Locator;
    private readonly equipmentChargeInput: Locator;
    private readonly freightCostInput: Locator;
    private readonly flightCostInput: Locator;
    private readonly carHireCostInput: Locator;
    private readonly accommodationCostInput: Locator;
    private readonly fuelCostInput: Locator;
    private readonly travelKmInput: Locator;
    private readonly parkingCostInput: Locator;
    private readonly otherCostInput: Locator;
    private readonly leadPersonnelDropdown: Locator;
    private readonly leadPersonnelDropdownOption: Locator;
    private readonly otherAssistantsInput: Locator;
    private readonly otherAssistantsSelect: Locator;
    private readonly notApplicableCheckbox: Locator;
    private readonly askSignature: Locator;
    private readonly signatureCanvas: Locator;
    private readonly saveSignatureBtn: Locator;
    private readonly clientUnavailable: Locator;
    private readonly clientUnavailableYesButton: Locator;
    private readonly clientUnavailableOkButton: Locator;
    private readonly clientRepresentativeInput: Locator;
    private readonly toastMessage: Locator;

    private readonly completed: Locator;
    private readonly incomplete: Locator;
    private readonly incompleteReportReasonInput: Locator;
    private readonly incompleteReportReasonSaveBtn: Locator;
    private readonly hold: Locator;
    private readonly holdReasonInput: Locator;
    private readonly holdReasonSaveBtn: Locator;
    private readonly finish: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;
        this.tracker = new PVI_CurrentRecordTracker(page, deps);

        const c1 = (s: string): Locator => xp(page, `//div[@id='childDiv1']${s}`);

        this.timeCostCoveredInInput = c1(`//input[@id='additionalReportNo1']`);
        this.startDateCalendarBtn = c1(`//button[@data-target-name='startDate1']`);
        this.travelStartDateCalendarBtn = c1(`//button[@data-target-name='travelStartDate1']`);
        this.jobStartDateCalendarBtn = c1(`//button[@data-target-name='jobStartDate1']`);
        this.jobEndDateCalendarBtn = c1(`//button[@data-target-name='jobEndDate1']`);
        this.travelEndDateCalendarBtn = c1(`//button[@data-target-name='travelEndDate1']`);
        this.travelStartTimeDropdown = c1(`//select[@id='travelStart1']`);
        this.jobStartTimeDropdown = c1(`//select[@id='jobStart1']`);
        this.jobEndTimeDropdown = c1(`//select[@id='jobFinish1']`);
        this.travelEndTimeDropdown = c1(`//select[@id='travelFinish1']`);
        this.siteDelayHoursDropdown = c1(`//select[@id='siteDelayHrs1']`);
        this.siteDelayReasonTextarea = c1(`//textarea[@id='siteDelayReasons1']`);
        this.notesForOfficeUseTextarea = c1(`//textarea[@id='officeNotes1']`);
        this.nonConformities = page.locator('#advisedToClient1');
        this.repairTestHoursDropdown = c1(`//select[@id='repairTestHrs1']`);
        this.consumablesInput = c1(`//input[@id='aerosolsUsed1']`);
        this.equipmentChargeInput = c1(`//input[@id='equipmentCharge1']`);
        this.freightCostInput = c1(`//input[@id='freightCost1']`);
        this.flightCostInput = c1(`//input[@id='flightCost1']`);
        this.carHireCostInput = c1(`//input[@id='carHireCost1']`);
        this.accommodationCostInput = c1(`//input[@id='accommodationCost1']`);
        this.fuelCostInput = c1(`//input[@id='fuelCost1']`);
        this.travelKmInput = c1(`//input[@id='travelKM1']`);
        this.parkingCostInput = c1(`//input[@id='parkingCost1']`);
        this.otherCostInput = c1(`//input[@id='otherCost1']`);
        this.leadPersonnelDropdown = page.locator('#select2-testPersonnel11-container');
        this.leadPersonnelDropdownOption = xp(page, `//li[starts-with(@id,'select2-testPersonnel11-result')][1]`);
        this.otherAssistantsInput = c1(`//input[@id='otherAssistants1']`);
        this.otherAssistantsSelect = xp(page, `//div[normalize-space()='OMS Administrator' and @class='ui-menu-item-wrapper']`);
        this.notApplicableCheckbox = xp(page, `//input[@id='notApplicable1' and @type="checkbox"]`);
        this.askSignature = page.locator('#sign1');
        this.signatureCanvas = page.locator('#signature-pad');
        this.saveSignatureBtn = page.locator('#save-img');
        this.clientUnavailable = page.locator('#timeAndCostEmailCount1');
        this.clientUnavailableYesButton = xp(page, `//button[contains(@class,'btn-emailTimeCost')]`);
        this.clientUnavailableOkButton = xp(page, `//button[@class="btn btn btn-primary btn-sm" and normalize-space()='OK']`);
        this.clientRepresentativeInput = c1(`//input[@id='approvalName1']`);
        this.toastMessage = page.locator('.toast-message').first();

        this.completed = page.locator('#completed');
        this.incomplete = page.locator('#incomplete');
        this.incompleteReportReasonInput = page.locator('#reportInCompleteComment');
        this.incompleteReportReasonSaveBtn = page.locator('#saveReportIncompleteComment');
        this.hold = page.locator('#hold');
        this.holdReasonInput = page.locator('#reportHoldComment');
        this.holdReasonSaveBtn = page.locator('#saveReportHoldComment');
        this.finish = xp(page, `//button[normalize-space()='Finish' and @id="next_form"]`);
    }

    // ==========================================
    // Action methods
    // ==========================================

    async enterTimeCostCoveredIn(value: string): Promise<void> {
        await this.timeCostCoveredInInput.fill(value);
        await this.timeCostCoveredInInput.clear();
    }

    /** Picks `targetDate` from the open datepicker (current month view), after any toast has gone. */
    async selectDate(calendarTrigger: Locator, targetDate: Date): Promise<void> {
        try {
            await this.toastMessage.waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => undefined);
            await calendarTrigger.click();

            const calendar = this.page.locator('#ui-datepicker-div');
            await expect(calendar).toBeVisible();

            const day = calendar
                .locator(
                    `xpath=.//td[@data-month='${targetDate.getMonth()}' and @data-year='${targetDate.getFullYear()}' and not(contains(@class,'ui-state-disabled'))]//a[text()='${targetDate.getDate()}']`
                )
                .first();
            if ((await day.count()) > 0) {
                await day.click();
            } else {
                await calendar.locator(`xpath=.//td[contains(@class,'ui-datepicker-current-day')]//a`).first().click();
            }
            this.deps.logger.info(`Selected Date: ${targetDate.toDateString()}`);
        } catch (error) {
            this.deps.logger.error(`Calendar selection failed | ${error instanceof Error ? error.message : String(error)}`);
            throw new Error('Calendar selection failed.', { cause: error });
        }
    }

    async selectDates(): Promise<void> {
        const today = new Date();
        await this.selectDate(this.startDateCalendarBtn, today);
        await this.selectDate(this.travelStartDateCalendarBtn, today);
        await this.selectDate(this.jobStartDateCalendarBtn, today);
        await this.selectDate(this.jobEndDateCalendarBtn, today);
        await this.selectDate(this.travelEndDateCalendarBtn, today);
    }

    async selectTimes(
        travelStartTime = '06:00am',
        jobStartTime = '09:00am',
        jobEndTime = '05:00pm',
        travelEndTime = '08:00pm'
    ): Promise<void> {
        await this.travelStartTimeDropdown.selectOption({ label: travelStartTime });
        await this.jobStartTimeDropdown.selectOption({ label: jobStartTime });
        await this.jobEndTimeDropdown.selectOption({ label: jobEndTime });
        await this.travelEndTimeDropdown.selectOption({ label: travelEndTime });
    }

    async selectTimesAndDates(): Promise<void> {
        await this.selectDates();
        await this.selectTimes();
    }

    async enterSiteDelayHours(hours: string): Promise<void> {
        await this.siteDelayHoursDropdown.selectOption({ label: hours });
    }

    async validateSiteDelayReasonCharLimit(): Promise<void> {
        await this.validateCharacterLimit(this.siteDelayReasonTextarea, 'Site Delay Reason', 750, 750, 755, 740);
        await this.siteDelayReasonTextarea.fill('Waiting for permit approval');
    }

    async validateNotesForOfficeUseCharLimit(): Promise<void> {
        await this.validateCharacterLimit(this.notesForOfficeUseTextarea, 'Notes for office use only', 240, 240, 245, 230);
        await this.notesForOfficeUseTextarea.fill('write the notes');
    }

    async selectRepairTestHours(hours: string): Promise<void> {
        await this.nonConformities.selectOption({ value: 'true' });
        await this.repairTestHoursDropdown.selectOption({ label: hours });
    }

    async enterConsumables(value: string): Promise<void> { await this.consumablesInput.fill(value); }
    async enterEquipmentCharge(value: string): Promise<void> { await this.equipmentChargeInput.fill(value); }
    async enterFreightCost(value: string): Promise<void> { await this.freightCostInput.fill(value); }
    async enterFlightCost(value: string): Promise<void> { await this.flightCostInput.fill(value); }
    async enterCarHireCost(value: string): Promise<void> { await this.carHireCostInput.fill(value); }
    async enterAccommodationCost(value: string): Promise<void> { await this.accommodationCostInput.fill(value); }
    async enterFuelCost(value: string): Promise<void> { await this.fuelCostInput.fill(value); }
    async enterTravelKm(value: string): Promise<void> { await this.travelKmInput.fill(value); }
    async enterParkingCost(value: string): Promise<void> { await this.parkingCostInput.fill(value); }

    async enterOtherCost(value: string): Promise<void> {
        await this.otherCostInput.fill(value);
        await this.leadPersonnelDropdown.click();
        await this.leadPersonnelDropdownOption.click();
    }

    async enterOtherAssistants(assistants: string): Promise<void> {
        await this.otherAssistantsInput.pressSequentially(assistants); // autocomplete needs key events
        await this.otherAssistantsSelect.click();
    }

    async clientSignature(clientRepName: string): Promise<void> {
        await this.notApplicableCheckbox.scrollIntoViewIfNeeded();
        if (await this.notApplicableCheckbox.isChecked()) {
            await this.notApplicableCheckbox.click();
        }
        try {
            await expect(this.askSignature).toBeEnabled({ timeout: 10_000 });
        } catch (error) {
            throw new Error('Sign button did not enable after unchecking Not Applicable.', { cause: error });
        }
        await this.askSignature.click();
        await this.drawSignature();
        await this.saveSignatureBtn.click();

        // Selenium wrapped this in try/catch-ignore; the button only exists in some states.
        if (await isVisibleWithin(this.clientUnavailable, 3_000)) {
            await this.clientUnavailable.click();
            await this.clientUnavailableYesButton.click();
            await this.clientUnavailableOkButton.click();
        }
        await this.clientRepresentativeInput.clear();
        await this.clientRepresentativeInput.fill(clientRepName);
    }

    // ==========================================
    // Tracker validations
    // ==========================================

    private async navigateBackTwice(): Promise<void> {
        await this.page.goBack({ waitUntil: 'domcontentloaded' });
        await waitForLoad(this.page, 15, this.deps.logger);
        await this.page.goBack({ waitUntil: 'domcontentloaded' });
        await waitForLoad(this.page, 15, this.deps.logger);
        this.deps.logger.info('✓ Navigated back twice. Restored PVI Time & Costing Section 7 page.');
    }

    async verifyIncompleteRecordInTracker(): Promise<void> {
        this.incompleteRecordFound = await this.tracker.verifyRecordInTracker('Incomplete (Withheld)');
        await this.navigateBackTwice();
    }

    async withheldmethod(): Promise<void> {
        this.withheldRecordFound = await this.tracker.verifyRecordInTracker('Withheld');
        await this.navigateBackTwice();
    }

    async reportsCheckBox(incompleteReason: string, holdReason: string, _reportNotRequiredReason?: string): Promise<void> {
        // 1. INCOMPLETE
        await this.incomplete.click();
        await this.incompleteReportReasonInput.fill(incompleteReason);
        await this.incompleteReportReasonSaveBtn.click();
        await waitForLoad(this.page, 5, this.deps.logger);
        await this.verifyIncompleteRecordInTracker();

        // 2. HOLD
        await this.hold.click();
        await this.holdReasonInput.fill(holdReason);
        await this.holdReasonSaveBtn.click();
        await waitForLoad(this.page, 5, this.deps.logger);
        await this.withheldmethod();

        // 3. COMPLETED & FINISH
        await this.completed.click();
        await this.finish.click();

        try {
            await expect(this.travelEndDateCalendarBtn).toBeEnabled();
            await this.travelEndTimeDropdown.selectOption({ label: '07:00pm' });
            await this.finish.click();
        } catch (error) {
            // Kept from Selenium: a failed second Finish is logged, the tracker verdict below decides pass/fail.
            this.deps.logger.error(`Finish button click failed: ${error instanceof Error ? error.message : String(error)}`);
        }

        expect(
            this.incompleteRecordFound && this.withheldRecordFound,
            `Current Records Tracker validation failed! Incomplete (Withheld) Found: ${this.incompleteRecordFound}, Withheld Found: ${this.withheldRecordFound}`
        ).toBe(true);
    }

    // ==========================================
    // Helpers (replace OMSCommonUtility)
    // ==========================================

    /**
     * Replacement for OMSCommonUtility.validateCharacterLimit (source not supplied; semantics inferred):
     * typing exactLen chars keeps all of them, typing overLen chars is capped at maxLimit,
     * typing underLen chars keeps all of them.
     */
    private async validateCharacterLimit(
        field: Locator,
        fieldName: string,
        maxLimit: number,
        exactLen: number,
        overLen: number,
        underLen: number
    ): Promise<void> {
        const cases: Array<{ typed: number; expected: number; label: string }> = [
            { typed: exactLen, expected: Math.min(exactLen, maxLimit), label: 'exact limit' },
            { typed: overLen, expected: maxLimit, label: 'over limit' },
            { typed: underLen, expected: underLen, label: 'under limit' },
        ];
        for (const c of cases) {
            await field.clear();
            await field.pressSequentially('a'.repeat(c.typed)); // keystrokes respect maxlength; fill() may not
            const actual = (await field.inputValue()).length;
            expect.soft(actual, `${fieldName}: ${c.label} (typed ${c.typed})`).toBe(c.expected);
        }
        await field.clear();
    }

    /** Replacement for OMSCommonUtility.drawSignatureUday: a simple stroke drawn on the signature canvas. */
    private async drawSignature(): Promise<void> {
        const box = await this.signatureCanvas.boundingBox();
        if (!box) throw new Error('Signature canvas is not visible.');
        const x = (f: number): number => box.x + box.width * f;
        const y = (f: number): number => box.y + box.height * f;

        await this.page.mouse.move(x(0.15), y(0.3));
        await this.page.mouse.down();
        await this.page.mouse.move(x(0.15), y(0.7), { steps: 8 });
        await this.page.mouse.move(x(0.35), y(0.7), { steps: 8 });
        await this.page.mouse.move(x(0.35), y(0.3), { steps: 8 });
        await this.page.mouse.move(x(0.6), y(0.6), { steps: 8 });
        await this.page.mouse.move(x(0.85), y(0.3), { steps: 8 });
        await this.page.mouse.up();
    }
}