import path from 'node:path';
import Ajv from 'ajv';
import { DataProvider } from './DataReader';

export class JsonSchemaValidator {
    private readonly ajv = new Ajv({ allErrors: true, strict: false });

    public validate(payload: unknown, schemaPath: string): void {
        const schema = DataProvider.readJson(schemaPath);
        const validate = this.ajv.compile(schema);

        if (!validate(payload)) {
            throw new Error(
                `Schema validation failed for ${path.basename(schemaPath)}: ${this.ajv.errorsText(validate.errors)}`,
            );
        }
    }
}
