// Maps a Zod validation error into a flat { field: message } map for inline display,
// mirroring the shape the server returns for a 400 (see docs/errors-and-validation.md).
import type { ZodError } from 'zod';

export type FieldErrorMap = Record<string, string>;

export function fieldErrorsFromZod(error: ZodError): FieldErrorMap {
  const fields: FieldErrorMap = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!(key in fields)) {
      fields[key] = issue.message;
    }
  }
  return fields;
}
