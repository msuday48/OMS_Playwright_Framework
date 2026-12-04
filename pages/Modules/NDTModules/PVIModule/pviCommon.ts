// pages/Modules/NDTModules/PVIModule/pviCommon.ts
// Helpers shared by the PVI page objects (replaces the repeated Selenium ActionDriver / OMSCommonUtility snippets).
import { expect, type Locator, type Page } from '@playwright/test';
import * as path from 'path';
import type { OmsPageServices } from '../../../common/pageServices';

type Logger = OmsPageServices['logger'];

/** XPath locator, first match only (Selenium findElement behaviour; avoids strict-mode errors). */
export const xp = (page: Page, selector: string): Locator => page.locator(`xpath=${selector}`).first();

/** XPath locator that keeps ALL matches (for count()/nth()/lists). */
export const xpAll = (page: Page, selector: string): Locator => page.locator(`xpath=${selector}`);

/** ActionDriver.waitForAjaxToComplete equivalent: waits for jQuery.active === 0. Bounded, never throws. */
export async function waitForAjaxIdle(page: Page, timeoutMs = 15_000): Promise<void> {
    try {
        await page.waitForFunction(
            () => {
                const jq = (window as unknown as { jQuery?: { active?: number } }).jQuery;
                return !jq || !jq.active;
            },
            undefined,
            { timeout: timeoutMs }
        );
    } catch {
        // bounded wait, same as the Selenium helper: continue if AJAX is still busy
    }
}

/** ActionDriver.waitForPageLoad(seconds): bounded, never fails the flow. */
export async function waitForLoad(page: Page, seconds: number, logger?: Logger): Promise<void> {
    try {
        await page.waitForLoadState('load', { timeout: seconds * 1000 });
    } catch {
        logger?.info(`[PVI] Page 'load' not reached within ${seconds}s, continuing.`);
    }
}

/** true if the locator becomes visible within the timeout; never throws. */
export async function isVisibleWithin(locator: Locator, timeoutMs: number): Promise<boolean> {
    try {
        await locator.waitFor({ state: 'visible', timeout: timeoutMs });
        return true;
    } catch {
        return false;
    }
}

/** Reads an optional .env value through EnvUtility; '' when the key is missing. */
export async function optionalEnvValue(deps: OmsPageServices, key: string): Promise<string> {
    try {
        return (await deps.env.requiredEnvValue(key)).trim();
    } catch {
        return '';
    }
}

/**
 * Types a trigger character key-by-key (jQuery UI autocomplete listens to key events)
 * and clicks the first suggestion. Retries up to 3 times like the Selenium version.
 */
export async function selectFirstAutocompleteOption(field: Locator, textToType: string, option: Locator): Promise<void> {
    await field.scrollIntoViewIfNeeded();
    await field.click();
    await field.fill('');
    await field.pressSequentially(textToType);

    for (let attempt = 0; attempt < 3; attempt++) {
        if (await isVisibleWithin(option, 5_000)) {
            await option.click();
            return;
        }
        await field.press('Backspace');
        await field.pressSequentially(textToType);
    }
    throw new Error(`Autocomplete selection failed to expand for text: ${textToType}`);
}

// ---------- jQuery UI datepicker ----------

export function formatDmy(date: Date): string {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${date.getFullYear()}`;
}

export function addDays(date: Date, days: number): Date {
    const copy = new Date(date.getTime());
    copy.setDate(copy.getDate() + days);
    return copy;
}

/** Clicks the day link for `date` in the already-open datepicker (current month/year view). */
export async function clickDayInDatepicker(page: Page, date: Date): Promise<void> {
    const day = xp(
        page,
        `//div[@id='ui-datepicker-div']//td[@data-month='${date.getMonth()}' and @data-year='${date.getFullYear()}']//a[text()='${date.getDate()}']`
    );
    await day.click();
}

/** Opens the datepicker on `input`, picks year + short month from the dropdowns, then the day. */
export async function pickDatepickerDate(page: Page, input: Locator, date: Date): Promise<void> {
    await input.click();
    const calendar = page.locator('#ui-datepicker-div');
    await expect(calendar).toBeVisible();
    await calendar.locator('select.ui-datepicker-year').selectOption({ label: String(date.getFullYear()) });
    await calendar
        .locator('select.ui-datepicker-month')
        .selectOption({ label: date.toLocaleString('en-US', { month: 'short' }) });
    await clickDayInDatepicker(page, date);
}

// ---------- Section 4 / 5 reference-data import modal ----------

/** Click Conditions / Recommendations / Conformance, tick the first row, press OK, wait for the modal to close. */
export async function importReferenceData(
    page: Page,
    importButton: Locator,
    category: string,
    section: string,
    logger: Logger
): Promise<void> {
    logger.info(`Initiating reference data import for ${section}: ${category}`);
    await importButton.click();

    const modal = xp(
        page,
        `//div[contains(@class, 'reference-data-modal-dialog')][ancestor::div[contains(@class,'modal') and (contains(@class,'in') or contains(@style,'display: block'))]]`
    );
    await expect(modal).toBeVisible({ timeout: 15_000 });

    const rows = modal.locator(
        `xpath=.//table[@id='referenceDataTable']//tbody/tr[1]//input[contains(@class, 'referenceDataCheckbox')]`
    );
    if ((await rows.count()) === 0) {
        throw new Error(`${section} (${category}) - No selectable reference data rows found in modal table #referenceDataTable.`);
    }
    const checkbox = rows.first();
    await expect(checkbox).toBeEnabled();
    // Kept from the Selenium version: the OMS modal checkbox / OK button are JS-clicked.
    if (!(await checkbox.isChecked())) {
        await checkbox.evaluate((el) => (el as HTMLElement).click());
    }
    if (!(await checkbox.isChecked())) {
        throw new Error(`${section} (${category}) - Failed to select the first data row checkbox in the reference table.`);
    }

    const okButton = modal.locator(`xpath=.//button[@id='add-ok-refData']`);
    await expect(okButton).toBeEnabled();
    await okButton.evaluate((el) => (el as HTMLElement).click());

    await expect(modal).toBeHidden();
    await waitForAjaxIdle(page);
    logger.info(`✓ ${section} — ${category} import completed.`);
}

// ---------- file chooser (replaces OMSCommonUtility.fileUpload OS dialog) ----------

/** Clicks a button that opens the native file dialog and feeds it a file from testdata/. */
export async function uploadViaFileChooser(page: Page, trigger: Locator, fileName: string): Promise<void> {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), trigger.click()]);
    await chooser.setFiles(path.resolve(process.cwd(), 'testdata', fileName));
}
