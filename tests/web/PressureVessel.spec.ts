// tests/web/PressureVessel.spec.ts  (Java: presuureVessel)
import { test } from '../../fixtures/uiFixture';

test.describe.serial('Pressure equipment', () => {
    // TODO(reference data): Java's verifyReferenceDataLifecycle() drives the ReferenceData page
    //   ("Blank_data" key: select/clear/add/cancel/save/edit/audit trail/delete). ReferenceData.java was not
    //   supplied, so that test is not converted yet.

    test('TS_001_pressureEquipmentCreation', async ({ assetsPageManager, uiLogger }) => {
        // TODO(navigation): Java called homepage.clientAssetRegister() here (HomePage.java not supplied).
        const pressureEquipment = assetsPageManager.pressureEquipment;

        await pressureEquipment.createNewAsset();

        uiLogger.info('====== Starting Sub-Form Execution for Created Asset ======');
        await pressureEquipment.processInspectionRecords();
        await pressureEquipment.processCalibrationRecords();
        await pressureEquipment.processDesignAndRegistrationRecords();
        uiLogger.info('====== End-to-End Asset Sub-form Operations Completed Successfully ======');
    });
});
