// pages/Modules/NDTModules/PVIModule/PVI_CurrentRecordTracker.ts
import { expect, type Locator, type Page } from '@playwright/test';
import { xpathLiteral } from '../../../../utils/xpath';
import type { OmsPageServices } from '../../../common/pageServices';
import { waitForAjaxIdle, waitForLoad, xp } from './pviCommon';

export class PVI_CurrentRecordTracker {
    private readonly page: Page;
    private readonly deps: OmsPageServices;

    private readonly homeDropdownToggle: Locator;
    private readonly currentRecordsTrackerLink: Locator;
    private readonly jobNumberInput: Locator;
    private readonly jobStatusDropdown: Locator;
    private readonly searchJobsBtn: Locator;
    private readonly reportNumberLinks: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;

        this.homeDropdownToggle = xp(page, `//a[contains(@class,'dropdown-toggle') and normalize-space()='Home' or contains(.,'Home')]`);
        this.currentRecordsTrackerLink = xp(page, `//a[@href='/oms/dashboardCntrl' and contains(normalize-space(),'Current records tracker')]`);
        this.jobNumberInput = page.locator('#jobNumber');
        this.jobStatusDropdown = page.locator('#jobStatusInformation');
        this.searchJobsBtn = page.locator('#searchJobs');
        this.reportNumberLinks = page.locator(`xpath=//a[contains(@id,'btn-ReportNo')]`);
    }

    private autocompleteOption(jobNumber: string): Locator {
        return xp(
            this.page,
            `//ul[contains(@class,'ui-autocomplete')]//li[contains(@class,'ui-menu-item')]//div[normalize-space()=${xpathLiteral(jobNumber)}]`
        );
    }

    /**
     * Navigates to Current Records Tracker, applies the job number + status filter and
     * returns true if PVIRecordNo is present in any result row.
     * @param targetStatus visible text of the Job Status dropdown, e.g. "Ready to sign", "Withheld"
     */
    async verifyRecordInTracker(targetStatus: string): Promise<boolean> {
        const jobNumber = (await this.deps.env.requiredEnvValue('PVI')).trim();
        const expectedRecordNo = (await this.deps.env.requiredEnvValue('PVIRecordNo')).trim();
        if (!jobNumber) throw new Error(`Property 'PVI' (Job Number) is empty in .env`);
        if (!expectedRecordNo) throw new Error(`Property 'PVIRecordNo' is empty in .env`);

        const log = this.deps.logger;
        log.info(`TRACKER VALIDATION: JobNo [${jobNumber}], RecordNo [${expectedRecordNo}], Status [${targetStatus}]`);

        // 1. Home -> Current records tracker
        await this.homeDropdownToggle.click();
        await expect(this.currentRecordsTrackerLink).toBeVisible();
        await this.currentRecordsTrackerLink.click();

        // 2. Dashboard loaded
        await waitForLoad(this.page, 15, log);
        await expect(this.jobNumberInput).toBeVisible();

        // 3. Job number + autocomplete (typed key-by-key so jQuery UI autocomplete fires)
        await this.jobNumberInput.clear();
        await this.jobNumberInput.pressSequentially(jobNumber);
        const suggestion = this.autocompleteOption(jobNumber);
        try {
            await suggestion.waitFor({ state: 'visible', timeout: 15_000 });
            await suggestion.click();
            log.info(`✓ Selected autocomplete suggestion for Job: ${jobNumber}`);
        } catch (e) {
            log.warn(`Autocomplete suggestion not clickable; pressing ENTER: ${e instanceof Error ? e.message : String(e)}`);
            await this.jobNumberInput.press('Enter');
        }

        // 4. Status
        await this.jobStatusDropdown.selectOption({ label: targetStatus });
        log.info(`✓ Selected status: '${targetStatus}'`);

        // 5. Search
        await this.searchJobsBtn.click();
        await waitForAjaxIdle(this.page);
        // An empty result set is a valid outcome, so wait for a row but do not fail if none appears.
        await this.reportNumberLinks.first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => undefined);

        // 6. Scan rows
        const texts = (await this.reportNumberLinks.allInnerTexts()).map((t) => t.trim());
        log.info(`Total record rows found on dashboard: ${texts.length}`);
        let found = false;
        texts.forEach((text, i) => log.info(`Checking Row [${i + 1}]: Found Report No '${text}'`));
        for (let i = 0; i < texts.length; i++) {
            const text = texts[i] ?? '';
            if (text.toLowerCase() === expectedRecordNo.toLowerCase() || text.includes(expectedRecordNo)) {
                found = true;
                log.info(`✓ MATCH FOUND at row [${i + 1}]: '${text}' matches expected '${expectedRecordNo}'`);
                break;
            }
        }
        if (!found) {
            log.error(`❌ FAILED: Record '${expectedRecordNo}' with Job '${jobNumber}' was NOT found under status '${targetStatus}'!`);
        }
        return found;
    }
}
