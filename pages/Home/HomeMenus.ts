// pages/common/HomeMenus.ts
// Playwright conversion of the HOME DROPDOWN MENU part of the Selenium HomePage
// (Jobs & process records, Clients, Specifications, Assets).
// Popup / chatbot / timesheet handling is NOT repeated here: HomePage.handlePopups() already exists in the TS framework.
import type { Locator, Page } from '@playwright/test';
import type { OmsPageServices } from '../common/pageServices';
import { waitForLoad, xp } from '../Modules/NDTModules/PVIModule/pviCommon';

export class HomeMenus {
    private readonly page: Page;
    private readonly deps: OmsPageServices;

    // Jobs & process records
    private readonly jobsProcessRecordsMenu: Locator;
    private readonly createJobLink: Locator;
    private readonly searchAndProcessDataLink: Locator;
    private readonly searchJobLink: Locator;

    // Clients
    private readonly clientDropdown: Locator;
    private readonly customersLink: Locator;

    // Specifications
    private readonly specificationsDropdown: Locator;
    private readonly specificationsStandardsLink: Locator;
    private readonly standardsMaterialLink: Locator;
    private readonly specificationStandardsLink: Locator;
    private readonly specificationProcedureLink: Locator;
    private readonly specificationProcessStandardLink: Locator;

    // Assets
    private readonly assetDropdown: Locator;
    private readonly clientAssetRegisterLink: Locator;
    private readonly pressureEquipmentLink: Locator;
    private readonly tankEquipmentLink: Locator;
    private readonly lsaEquipmentLink: Locator;

    constructor(page: Page, deps: OmsPageServices) {
        this.page = page;
        this.deps = deps;

        this.jobsProcessRecordsMenu = xp(page, `//a[normalize-space()='Job & process records']`);
        this.createJobLink = xp(page, `//a[normalize-space()='Job & process records']//ancestor::li//a[normalize-space()='Create job']`);
        this.searchAndProcessDataLink = xp(page, `//a[@data-original-title="Search records & add test, inspection, process data"]`);
        this.searchJobLink = xp(page, `//a[normalize-space()='Search jobs']`);

        this.clientDropdown = xp(page, `//a[normalize-space()='Clients']`);
        this.customersLink = xp(page, `(//a[normalize-space()='Customers'])`);

        this.specificationsDropdown = xp(page, `//a[normalize-space()='Specifications']`);
        this.specificationsStandardsLink = xp(page, `//a[normalize-space()='Standards']`);
        this.standardsMaterialLink = xp(page, `//a[normalize-space()='Materials']`);
        this.specificationStandardsLink = xp(page, `//a[normalize-space()='Specification standards']`);
        this.specificationProcedureLink = xp(page, `//a[normalize-space()='Procedures']`);
        this.specificationProcessStandardLink = xp(page, `//a[normalize-space()='Process standard']`);

        this.assetDropdown = xp(page, `//a[normalize-space()='Asset']`);
        this.clientAssetRegisterLink = xp(page, `//a[normalize-space()='Client assets register']`);
        this.pressureEquipmentLink = xp(page, `//a[normalize-space()='Pressure equipment']`);
        this.tankEquipmentLink = xp(page, `//a[normalize-space()='Tanks']`);
        this.lsaEquipmentLink = xp(page, `//a[contains(normalize-space(),'Lifting systems')]`);
    }

    // ---------- Jobs & process records ----------
    async jobsProcessRecords(): Promise<void> {
        await this.jobsProcessRecordsMenu.click();
        await this.createJobLink.click();
    }

    async searchAndProcessData(): Promise<void> {
        this.deps.logger.info('[HOME MENU] Job & process records > Search records & add process data');
        await this.jobsProcessRecordsMenu.click();
        await this.searchAndProcessDataLink.click();
    }

    async searchJob(): Promise<void> {
        await this.jobsProcessRecordsMenu.click();
        await this.searchJobLink.click();
    }

    // ---------- Clients ----------
    async setCustomers(): Promise<void> {
        await this.clientDropdown.click();
        await this.customersLink.click();
        await waitForLoad(this.page, 3, this.deps.logger);
    }

    // ---------- Specifications ----------
    async specificationsMaterial(): Promise<void> {
        await this.specificationsDropdown.click();
        await this.specificationsStandardsLink.click();
        await this.standardsMaterialLink.click();
    }

    async specificationsProcedure(): Promise<void> {
        await this.specificationsDropdown.click();
        await this.specificationsStandardsLink.click();
        await this.specificationProcedureLink.click();
    }

    async specificationProcessStandard(): Promise<void> {
        await this.specificationsDropdown.click();
        await this.specificationsStandardsLink.click();
        await this.specificationProcessStandardLink.click();
    }

    async specificationStandards(): Promise<void> {
        await this.specificationsDropdown.click();
        await this.specificationsStandardsLink.click();
        await this.specificationStandardsLink.click();
    }

    // ---------- Assets ----------
    async clientAssetRegister(): Promise<void> {
        this.deps.logger.info('[HOME MENU] Asset > Client assets register > Pressure equipment');
        await this.assetDropdown.click();
        await this.clientAssetRegisterLink.click();
        await this.pressureEquipmentLink.click();
    }

    async clientAssetRegisterTank(): Promise<void> {
        await this.assetDropdown.click();
        await this.clientAssetRegisterLink.click();
        await this.tankEquipmentLink.click();
    }

    async clientAssetRegisterLSA(): Promise<void> {
        await this.assetDropdown.click();
        await this.clientAssetRegisterLink.click();
        await this.lsaEquipmentLink.click();
    }
}