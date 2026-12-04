// pages/Modules/NDTModules/PVIModule/PVI_ExternalInspectionSection4.ts
import { expect, type Locator, type Page } from '@playwright/test';
import type { OmsPageServices } from '../../../common/pageServices';
import {
    clickDayInDatepicker,
    importReferenceData,
    selectFirstAutocompleteOption,
    xp,
    xpAll,
} from './pviCommon';

export class PVI_ExternalInspectionSection4 {
    private readonly page: Page;
    private readonly deps: OmsPageServices;

    private readonly visibleAutocompleteOption: Locator;
    private readonly conditionsImportBtn: Locator;
    private readonly recommendationsImportBtn: Locator;
    private readonly conformanceImportBtn: Locator;
    private readonly nonReportableNotes: Locator;
    private readonly saveAndContinueBtn: Locator;
    private readonly nextInspectionDateField: Locator;
    private readonly questionLabels: Locator;
    private readonly questionTextAreas: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;

        this.visibleAutocompleteOption = xp(
            page,
            `//ul[contains(@class, 'ui-autocomplete') and not(contains(@style, 'display: none'))]/li[contains(@class, 'ui-menu-item')][1]/div`
        );
        this.conditionsImportBtn = page.locator('#condition');
        this.recommendationsImportBtn = page.locator('#recommendation');
        this.conformanceImportBtn = page.locator('#conformance');
        this.nonReportableNotes = xp(page, `//textarea[contains(@id, 'nonReportableNotesSection')]`);
        this.saveAndContinueBtn = page.locator('#next_form');
        this.nextInspectionDateField = page.locator('#nextExternalInspectionDate');
        this.questionLabels = xpAll(
            page,
            `//div[@class='form-group' and .//textarea[contains(@class,'questionTextArea')]]//label[@class='control-label']`
        );
        this.questionTextAreas = xpAll(page, `//textarea[contains(@class, 'questionTextArea')]`);
    }

    /**
     * Soft-asserts the first question label against PVIExternalQuestion, fills every question
     * via autocomplete and runs the three reference-data imports.
     */
    async fillExternalInspectionSection(): Promise<void> {
        const expectedQuestion = await this.deps.env.requiredEnvValue('PVIExternalQuestion');

        await this.questionLabels.first().waitFor({ state: 'attached' });
        if ((await this.questionLabels.count()) > 0) {
            let actual = ((await this.questionLabels.first().innerText()) ?? '').trim();
            if (actual.endsWith('*')) actual = actual.slice(0, -1).trim();
            expect
                .soft(actual, 'Mismatch between UI question label and PVIExternalQuestion value!')
                .toBe(expectedQuestion);
            this.deps.logger.info(`✓ Soft assertion executed for Question text: ${actual}`);
        }

        await this.questionTextAreas.first().waitFor({ state: 'attached' });
        const count = await this.questionTextAreas.count();
        for (let i = 0; i < count; i++) {
            await selectFirstAutocompleteOption(this.questionTextAreas.nth(i), 'S', this.visibleAutocompleteOption);
        }

        await this.handleImportSection(this.conditionsImportBtn, 'Conditions');
        await this.handleImportSection(this.recommendationsImportBtn, 'Recommendations');
        await this.handleImportSection(this.conformanceImportBtn, 'Conformance');

        if (await this.nonReportableNotes.isVisible()) {
            await selectFirstAutocompleteOption(this.nonReportableNotes, 'S', this.visibleAutocompleteOption);
        }
    }

    async handleImportSection(importBtn: Locator, category: string): Promise<void> {
        await importReferenceData(this.page, importBtn, category, 'Section 4', this.deps.logger);
    }

    async selectNextInspectionDate(): Promise<void> {
        await this.nextInspectionDateField.click();
        await expect(this.page.locator('#ui-datepicker-div')).toBeVisible();
        await clickDayInDatepicker(this.page, new Date());

        const firstQuestion = this.questionTextAreas.first();
        await expect(firstQuestion).toBeVisible();
        await firstQuestion.fill('As per attached document');
        await firstQuestion.press('Tab');
        this.deps.logger.info('✓ Text successfully entered into the question textarea.');
    }

    async saveAndContinue(): Promise<void> {
        await this.saveAndContinueBtn.click();
    }
}
