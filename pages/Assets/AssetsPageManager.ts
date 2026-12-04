import type { Page } from '@playwright/test';
import type { OmsPageServices } from '../common/pageServices';
import { PressureEquipment } from './PressureEquipment';

/** Page manager for the Assets section; page objects will be added here. */
export class AssetsPageManager {
    private _pressureEquipment?: PressureEquipment;

    constructor(private readonly page: Page, private readonly deps: OmsPageServices) { }

    get pressureEquipment(): PressureEquipment {
        return (this._pressureEquipment ??= new PressureEquipment(this.page, this.deps));
    }
}
