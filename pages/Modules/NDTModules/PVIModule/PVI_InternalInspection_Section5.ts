// pages/Modules/NDTModules/PVIModule/PVI_InternalInspection_Section5.ts
import { expect, type Locator, type Page } from '@playwright/test';
import type { OmsPageServices } from '../../../common/pageServices';
import {
    clickDayInDatepicker,
    importReferenceData,
    selectFirstAutocompleteOption,
    waitForAjaxIdle,
    waitForLoad,
    xp,
    xpAll,
} from './pviCommon';

export class PVI_InternalInspection_Section5 {
    private readonly page: Page;
    private readonly deps: OmsPageServices;

    private readonly visibleAutocompleteOption: Locator;
    private readonly refreshQuestionsBtn: Locator;
    private readonly refreshConfirmBtn: Locator;
    private readonly questionLabels: Locator;
    private readonly questionTextAreas: Locator;

    private readonly conditionsImportBtn: Locator;
    private readonly recommendationsImportBtn: Locator;
    private readonly conformanceImportBtn: Locator;

    private readonly commonNotesDropdown: Locator;
    private readonly titleOfCommonNotes: Locator;
    private readonly addCommonNotesBtn: Locator;
    private readonly commonNotesEnterText: Locator;

    private readonly moduleSpecificNotesDropdown: Locator;
    private readonly moduleSpecificNotesTitle: Locator;
    private readonly addModuleNotesBtn: Locator;
    private readonly moduleEnterText: Locator;

    private readonly dateInput: Locator;
    private readonly nonReportableNotes: Locator;
    private readonly saveAndContinueBtn: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;

        this.visibleAutocompleteOption = xp(
            page,
            `//ul[contains(@class, 'ui-autocomplete') and not(contains(@style, 'display: none'))]/li[contains(@class, 'ui-menu-item')][1]/div`
        );
        this.refreshQuestionsBtn = page.locator('#refreshQA');
        this.refreshConfirmBtn = xp(page, `//button[@data-bb-handler='confirm']`);
        this.questionLabels = xpAll(
            page,
            `//div[@class='form-group' and .//textarea[contains(@class,'questionTextArea')]]//label[@class='control-label']`
        );
        this.questionTextAreas = xpAll(page, `//form[@id='myForm']//textarea[contains(@class, 'questionTextArea')]`);

        this.conditionsImportBtn = page.locator('#condition');
        this.recommendationsImportBtn = page.locator('#recommendation');
        this.conformanceImportBtn = page.locator('#conformance');

        this.commonNotesDropdown = xp(page, `//a[@aria-controls='commonNotesCollapse']`);
        this.titleOfCommonNotes = page.locator('#titleOfCommonNotesOnReport');
        this.addCommonNotesBtn = page.locator('#add');
        this.commonNotesEnterText = page.locator('#commonNotesField3');

        this.moduleSpecificNotesDropdown = xp(page, `//a[@aria-controls='moduleSpecificNotesCollapse']`);
        this.moduleSpecificNotesTitle = page.locator('#titleOfModuleSpecificNotesOnReport');
        this.addModuleNotesBtn = page.locator('#addModuleSpecificNotes');
        this.moduleEnterText = page.locator('#moduleSpecificNotesField1');

        this.dateInput = page.locator('#nextInternalInspectionDate');
        this.nonReportableNotes = page.locator('#nonReportableNotesSection5');
        this.saveAndContinueBtn = page.locator('#next_form');
    }

    async syncAndRefreshQuestions(): Promise<void> {
        await this.refreshQuestionsBtn.click();
        await this.refreshConfirmBtn.click();
        await waitForAjaxIdle(this.page);
    }

    async fillInternalInspectionSection(): Promise<void> {
        const expectedQuestion = await this.deps.env.requiredEnvValue('PVIInternalQuestion');

        await this.questionLabels.first().waitFor({ state: 'attached' });
        if ((await this.questionLabels.count()) > 0) {
            let actual = ((await this.questionLabels.first().innerText()) ?? '').trim();
            if (actual.endsWith('*')) actual = actual.slice(0, -1).trim();
            expect.soft(actual, 'Mismatch on Internal Question UI label!').toBe(expectedQuestion);
        }

        await this.questionTextAreas.first().waitFor({ state: 'attached' });
        const count = await this.questionTextAreas.count();
        for (let i = 0; i < count; i++) {
            const field = this.questionTextAreas.nth(i);
            const trigger = (await field.getAttribute('id')) === 'Question16' ? 'm' : 'S';
            await selectFirstAutocompleteOption(field, trigger, this.visibleAutocompleteOption);
        }

        await this.handleImportSection(this.conditionsImportBtn, 'Conditions');
        await this.handleImportSection(this.recommendationsImportBtn, 'Recommendations');
        await this.handleImportSection(this.conformanceImportBtn, 'Conformance');
    }

    async handleImportSection(importBtn: Locator, category: string): Promise<void> {
        await importReferenceData(this.page, importBtn, category, 'Section 5', this.deps.logger);
    }

    async selectCurrentDate(): Promise<void> {
        await this.dateInput.click();
        await expect(this.page.locator('#ui-datepicker-div')).toBeVisible();
        await clickDayInDatepicker(this.page, new Date());
    }

    async fillSection5AndContinue(commonNote: string, moduleNote: string, nonReportableText: string): Promise<void> {
        await this.ensurePanelExpanded(this.commonNotesDropdown, this.titleOfCommonNotes);
        await this.titleOfCommonNotes.fill(commonNote);
        await this.addCommonNotesBtn.click();
        await this.commonNotesEnterText.fill('OMS');

        await this.ensurePanelExpanded(this.moduleSpecificNotesDropdown, this.moduleSpecificNotesTitle);
        await this.moduleSpecificNotesTitle.fill(moduleNote);
        await this.addModuleNotesBtn.click();
        await this.moduleEnterText.fill('OMS');

        await this.nonReportableNotes.fill(nonReportableText);
        await this.selectCurrentDate();

        await this.saveAndContinueBtn.click();
        await waitForLoad(this.page, 10, this.deps.logger);
    }

    private async ensurePanelExpanded(dropdown: Locator, contentInside: Locator): Promise<void> {
        if ((await dropdown.getAttribute('aria-expanded')) !== 'true') {
            await dropdown.click();
            await expect(contentInside).toBeVisible(); // replaces Thread.sleep(1000)
        }
    }
}
