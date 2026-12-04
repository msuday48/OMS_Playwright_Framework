// tests/web/PVI_ModuleCreation.spec.ts
/**
 * PVI Module Creation - End-to-End Workflow
 *
 * IMPORTANT:
 * - This spec contains PVI module creation only.
 * - Job Creation is NOT part of this spec.
 * - A Job must already exist before this test suite is executed.
 * - The first test searches for and selects the existing Job, then starts PVI creation.
 *
 * Execution:
 *   TS_001 Search Existing Job and Start PVI Record
 *   TS_002 JSA Section 0
 *   TS_003 General Data Section 1
 *   TS_004 Job Application Section 2
 *   TS_005 Inspection Instruments Section 3
 *   TS_006 External Inspection Section 4
 *   TS_007 Internal Inspection Section 5
 *   TS_008 Photos and Sketches Section 6
 *   TS_009 Time and Costing Section 7
 *   TS_010 Return to Summary and Read PVI Record Number
 *   TS_011 Review Record
 *   TS_012 Sign Report
 *   TS_013 NCR Tracker
 *   TS_014 Copy Same Company
 *   TS_015 Copy Different Company
 *   TS_016 Email Draft Record
 *   TS_017 Email Draft Report
 *   TS_018 Email Client Declaration
 *   TS_019 Verify Audit Trail
 *   TS_020 Verify Activity History
 *   TS_021 Download Record
 */

import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/uiFixture';
import { PressureEquipment } from '../../pages/Assets/PressureEquipment';
import type { PVIPageManager } from '../../pages/Modules/NDTModules/PVIModule/PVIPageManager';

// ============================================================
// PVI SECTION FORM DATA
// ============================================================

const SPEC_FIELD_NO_TEXT = 'Not Required';
const SPEC_FIELD_YES_TEXT = 'Not Applicable';
const WORK_SCOPE_FIELD_TEXT = 'Any work scope variation';
const NON_REPORTABLE_NOTES_TEXT = 'As per attached document';
const COMMON_NOTES_TITLE = 'Normative general notes';
const MODULE_NOTES_TITLE = 'Module Specific Note 1';

// ============================================================
// SHARED RUNTIME STATE
// ============================================================

let workingWindow: Page | undefined;
let runtimeRecordNo = '';

/**
 * Rebind the PVI page manager to the active PVI window.
 * After Section 0 opens the new-record popup, later tests use that window.
 */
function pviOn(pvi: PVIPageManager, fallback: Page): PVIPageManager {
    pvi.useWindow(workingWindow ?? fallback);
    return pvi;
}

// ============================================================
// SERIAL PVI MODULE CREATION SUITE
// ============================================================

test.describe('PVI Module Creation', () => {
    // These tests depend on the state created by the preceding test.
    // A failure in an earlier test skips the remaining tests in this serial group.
    test.describe.configure({
        mode: 'serial',
        timeout: 300_000,
    });

    // --------------------------------------------------------
    // TS_001 - SEARCH EXISTING JOB AND START PVI RECORD
    // --------------------------------------------------------

    test('TS_001_PVIModuleCreation', async ({
        page,
        pviPageManager,
        moduleContext,
    }) => {
        const pvi = pviOn(pviPageManager, page);

        // Job Creation is intentionally not performed here.
        // Search and select the Job that has already been created.
        await pvi.homeMenus.searchAndProcessData();
        await pvi.searchAddProcessData.searchJobProcessData();
        await pvi.searchAddProcessData.verifySearchResults(moduleContext);

        // Open the PVI Section 0 / new-record window.
        workingWindow = await pvi.summaryPage.newRecord();
        pvi.useWindow(workingWindow);
    });

    // --------------------------------------------------------
    // TS_002 - JSA SECTION 0
    // --------------------------------------------------------

    test('TS_002_JSASection0', async ({ page, pviPageManager }) => {
        await pviOn(pviPageManager, page).jsaSection0.jsaSection0Buttons();
    });

    // --------------------------------------------------------
    // TS_003 - GENERAL DATA SECTION 1
    // --------------------------------------------------------

    test('TS_003_GeneralDataSection1', async ({
        page,
        pviPageManager,
    }) => {
        await pviOn(
            pviPageManager,
            page,
        ).generalDataSection1.generalDataSection1Buttons(
            SPEC_FIELD_NO_TEXT,
            SPEC_FIELD_YES_TEXT,
            WORK_SCOPE_FIELD_TEXT,
        );
    });

    // --------------------------------------------------------
    // TS_004 - JOB APPLICATION SECTION 2
    // --------------------------------------------------------

    test('TS_004_JobApplicationSection2', async ({
        page,
        pviPageManager,
        uiLogger,
    }) => {
        await pviOn(
            pviPageManager,
            page,
        ).jobInformationSection2.completeSection2AndValidate();

        uiLogger.info(
            'PVI Section 2 completed and Client Asset successfully validated.',
        );
    });

    // --------------------------------------------------------
    // TS_005 - INSPECTION INSTRUMENTS SECTION 3
    // --------------------------------------------------------

    test('TS_005_InspectionInstruments', async ({
        page,
        pviPageManager,
        uiServices,
        uiLogger,
    }) => {
        const pvi = pviOn(pviPageManager, page);
        const currentWindow = pvi.currentPage;

        // NOTE:
        // The Selenium ReferenceData "Blank_data" lifecycle is not converted
        // because ReferenceData.java and HomePage.java were not supplied.
        // Add those page objects and calls here when their TypeScript
        // implementations are available.

        const pressureEquipment = new PressureEquipment(
            currentWindow,
            uiServices,
        );

        await pressureEquipment.createNewAsset();

        uiLogger.info(
            '====== Starting Sub-Form Execution for Created Asset ======',
        );

        await pressureEquipment.processInspectionRecords();
        await pressureEquipment.processCalibrationRecords();
        await pressureEquipment.processDesignAndRegistrationRecords();

        // Close the asset window, return to the PVI window and select instruments.
        workingWindow =
            await pvi.inspectionInstrumentsSection3.selectAllInstrumentsFirstOption();

        pvi.useWindow(workingWindow);
        await pvi.inspectionInstrumentsSection3.saveAndContinue();
    });

    // --------------------------------------------------------
    // TS_006 - EXTERNAL INSPECTION SECTION 4
    // --------------------------------------------------------

    test('TS_006_PVIExternalInspectionSection4', async ({
        page,
        pviPageManager,
    }) => {
        const section4 = pviOn(
            pviPageManager,
            page,
        ).externalInspectionSection4;

        await section4.fillExternalInspectionSection();
        await section4.selectNextInspectionDate();
        await section4.saveAndContinue();
    });

    // --------------------------------------------------------
    // TS_007 - INTERNAL INSPECTION SECTION 5
    // --------------------------------------------------------

    test('TS_007_PVIInternalInspectionWorkflow', async ({
        page,
        pviPageManager,
    }) => {
        const section5 = pviOn(
            pviPageManager,
            page,
        ).internalInspectionSection5;

        await section5.syncAndRefreshQuestions();
        await section5.fillInternalInspectionSection();

        await section5.fillSection5AndContinue(
            COMMON_NOTES_TITLE,
            MODULE_NOTES_TITLE,
            NON_REPORTABLE_NOTES_TEXT,
        );
    });

    // --------------------------------------------------------
    // TS_008 - PHOTOS AND SKETCHES SECTION 6
    // --------------------------------------------------------

    test('TS_008_PVIPhotosAndSketchesSection6', async ({
        page,
        pviPageManager,
    }) => {
        const section6 = pviOn(
            pviPageManager,
            page,
        ).photosAndSketchesSection6;

        await section6.imageScreenshotSketches();
        await section6.internalDrawingsSketchesReports();
        await section6.saveAndContinueToSection7();
    });

    // --------------------------------------------------------
    // TS_009 - TIME AND COSTING SECTION 7
    // --------------------------------------------------------

    test('TS_009_PVITimeAndCostingSection7', async ({
        page,
        pviPageManager,
    }) => {
        const section7 = pviOn(
            pviPageManager,
            page,
        ).timeAndCostingSection7;

        await section7.selectTimesAndDates();
        await section7.enterSiteDelayHours('05:00');
        await section7.validateSiteDelayReasonCharLimit();
        await section7.validateNotesForOfficeUseCharLimit();
        await section7.selectRepairTestHours('02:00');
        await section7.enterConsumables('5');
        await section7.enterEquipmentCharge('1500');
        await section7.enterFreightCost('250');
        await section7.enterFlightCost('5000');
        await section7.enterCarHireCost('1200');
        await section7.enterAccommodationCost('3000');
        await section7.enterFuelCost('800');
        await section7.enterTravelKm('150');
        await section7.enterParkingCost('300');
        await section7.enterOtherCost('450');
        await section7.enterOtherAssistants('OMS Administrator');
        await section7.clientSignature('UDAY MS');

        // Validate Incomplete / Hold tracker options and finish Section 7.
        await section7.reportsCheckBox(
            'Incomplete due to missing client approval',
            'On hold due to site restriction',
            'Report not required as per client request',
        );
    });

    // --------------------------------------------------------
    // TS_010 - RETURN TO SUMMARY AND READ PVI RECORD NUMBER
    // --------------------------------------------------------

    test('TS_010_SwitchBackToSummaryAndSyncRecordNo', async ({
        page,
        uiLogger,
        pviPageManager,
        uiServices,
    }) => {
        const summaryWindow = page.context().pages()[0] ?? page;

        await summaryWindow.bringToFront();
        await summaryWindow.reload();
        await summaryWindow.waitForLoadState('load');

        workingWindow = summaryWindow;
        pviPageManager.useWindow(summaryWindow);

        runtimeRecordNo = (
            await uiServices.env.requiredEnvValue('PVIRecordNo')
        ).trim();

        expect(
            runtimeRecordNo,
            'PVI Record Number not found in configuration or execution properties!',
        ).not.toBe('');

        uiLogger.info(
            `✓ Focused PVI Summary Grid. Execution target record: [${runtimeRecordNo}]`,
        );
    });

    // --------------------------------------------------------
    // TS_011 - REVIEW RECORD
    // --------------------------------------------------------

    test('TS_011_ReviewRecord', async ({ page, pviPageManager }) => {
        const summary = pviOn(pviPageManager, page).summaryPage;

        await summary.reviewRecord(runtimeRecordNo);
        await summary.readyToSign();
    });

    // --------------------------------------------------------
    // TS_012 - SIGN REPORT
    // --------------------------------------------------------

    test('TS_012_SignReport', async ({ page, pviPageManager }) => {
        const summary = pviOn(pviPageManager, page).summaryPage;

        await summary.signReport(runtimeRecordNo);
        await summary.readyToEmail();
    });

    // --------------------------------------------------------
    // TS_013 - NCR TRACKER
    // --------------------------------------------------------

    test('TS_013_NcrTracker', async ({ page, pviPageManager }) => {
        await pviOn(pviPageManager, page).summaryPage.ncrTracker();
    });

    // --------------------------------------------------------
    // TS_014 - COPY SAME COMPANY
    // --------------------------------------------------------

    test('TS_014_CopySameCompany', async ({ page, pviPageManager }) => {
        await pviOn(pviPageManager, page).summaryPage.copySameCompany(
            runtimeRecordNo,
            'test',
        );
    });

    // --------------------------------------------------------
    // TS_015 - COPY DIFFERENT COMPANY
    // --------------------------------------------------------

    test('TS_015_CopyDifferentCompany', async ({
        page,
        pviPageManager,
    }) => {
        await pviOn(pviPageManager, page).summaryPage.copyDifferentCompany(
            runtimeRecordNo,
            'OMS',
            'Bangalore 123 #',
            'Uday',
        );
    });

    // --------------------------------------------------------
    // TS_016 - EMAIL DRAFT RECORD
    // --------------------------------------------------------

    test('TS_016_EmailDraftRecord', async ({ page, pviPageManager }) => {
        await pviOn(pviPageManager, page).summaryPage.emailDraftRecord(
            runtimeRecordNo,
        );
    });

    // --------------------------------------------------------
    // TS_017 - EMAIL DRAFT REPORT
    // --------------------------------------------------------

    test('TS_017_EmailDraftReport', async ({ page, pviPageManager }) => {
        await pviOn(pviPageManager, page).summaryPage.emailDraftReport(
            runtimeRecordNo,
        );
    });

    // --------------------------------------------------------
    // TS_018 - EMAIL CLIENT DECLARATION
    // --------------------------------------------------------

    test('TS_018_EmailClientDeclaration', async ({
        page,
        pviPageManager,
    }) => {
        await pviOn(
            pviPageManager,
            page,
        ).summaryPage.emailClientDeclaration(runtimeRecordNo);
    });

    // --------------------------------------------------------
    // TS_019 - VERIFY AUDIT TRAIL
    // --------------------------------------------------------

    test('TS_019_VerifyAuditTrail', async ({ page, pviPageManager }) => {
        await pviOn(pviPageManager, page).summaryPage.verifyAuditTrail(
            runtimeRecordNo,
        );
    });

    // --------------------------------------------------------
    // TS_020 - VERIFY ACTIVITY HISTORY
    // --------------------------------------------------------

    test('TS_020_VerifyActivityHistory', async ({
        page,
        pviPageManager,
    }) => {
        await pviOn(pviPageManager, page).summaryPage.verifyActivityHistory(
            runtimeRecordNo,
        );
    });

    // --------------------------------------------------------
    // TS_021 - DOWNLOAD PVI RECORD
    // --------------------------------------------------------

    test('TS_021_DownloadRecord', async ({ page, pviPageManager }) => {
        await pviOn(pviPageManager, page).summaryPage.downloadRecord(
            runtimeRecordNo,
        );
    });
});