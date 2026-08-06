// Validates req.body against a Zod schema at the route boundary. On failure it
// returns a typed 400 with per-field messages (see docs/errors-and-validation.md);
// on success it replaces req.body with the parsed, typed value.
import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

import { sendError, type FieldErrors } from '../lib/response.js';

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fields: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || '_';
        // Keep the first message per field for inline display.
        if (!(key in fields)) {
          fields[key] = issue.message;
        }
      }
      sendError(res, 400, 'Validation failed', fields);
      return;
    }
    req.body = result.data;
    next();
  };
}
