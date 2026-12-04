import type { Locator, Page } from '@playwright/test';
import { xpathLiteral } from '../../../../utils/xpath';
import type { OmsPageServices } from '../../../common/pageServices';
import type { ModuleExecutionContext } from '../../ModuleConfig/ModuleExecutionContext';

export class PVI_SearchAddProcessData {
    protected readonly page: Page;
    protected readonly deps: OmsPageServices;
    private readonly jobnoEnterBox: Locator;
    private readonly clientSearchDropdown: Locator;
    private readonly clientSearchInput: Locator;
    private readonly searchButton: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;
        this.jobnoEnterBox = page.locator("//input[@placeholder='Job number']");
        this.clientSearchDropdown = page.locator("//span[@id='select2-clientId-container']");
        this.clientSearchInput = page.locator("//input[contains(@class,'select2-search__field')]");
        this.searchButton = page.locator('#next_form');
    }

    private async getClient(): Promise<string> {
        return this.deps.env.requiredEnvValue('CreatedClient');
    }

    private async clientSearchResult(): Promise<Locator> {
        const client = await this.getClient();
        return this.page.locator(`//span[text()=${xpathLiteral(client)}]`);
    }

    public async searchJobProcessData(moduleContext?: ModuleExecutionContext): Promise<void> {
        await this.deps.uiActions.waitForPageLoad(6);
        let jobNo: string | undefined;
        if (moduleContext?.isRegistered()) {
            try {
                jobNo = await this.deps.env.getEnvValue(moduleContext.require().code);
            } catch {
                jobNo = undefined;
            }
        }
        if (!jobNo) {
            jobNo = (await this.deps.env.getEnvValue('CreatedJobNo')) ?? (await this.deps.env.getEnvValue('JobNumber'));
        }
        if (!jobNo) {
            throw new Error('FATAL: No valid Job Number found in .env tracking keys.');
        }
        await this.deps.uiActions.click(this.jobnoEnterBox);
        await this.deps.uiActions.fill(this.jobnoEnterBox, jobNo.trim());
        await this.deps.uiActions.click(this.clientSearchDropdown);
        await this.deps.uiActions.fill(this.clientSearchInput, await this.getClient());
        const result = await this.clientSearchResult();
        await this.deps.uiActions.waitForVisible(result);
        await this.deps.uiActions.click(result);
        await this.deps.uiActions.click(this.searchButton);
        await this.deps.uiActions.waitForAjaxToComplete(30);
    }

    public async verifySearchResults(moduleContext?: ModuleExecutionContext): Promise<void> {
        if (moduleContext) {
            const moduleButton = this.page.locator(`//a[normalize-space()=${xpathLiteral(moduleContext.require().code)}]`);
            await this.deps.uiActions.click(moduleButton);
            await this.deps.uiActions.waitForPageLoad(6);
        }
    }
}