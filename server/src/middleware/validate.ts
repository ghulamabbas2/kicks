// Validates req.body against a Zod schema at the route boundary. On failure it
// returns a typed 400 with per-field messages (see docs/errors-and-validation.md);
// on success it replaces req.body with the parsed, typed value.
import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

import { sendError, type FieldErrors } from '../lib/response.js';

function toFieldErrors(issues: { path: (string | number)[]; message: string }[]): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path.join('.') || '_';
    // Keep the first message per field for inline display.
    if (!(key in fields)) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      sendError(res, 400, 'Validation failed', toFieldErrors(result.error.issues));
      return;
    }
    req.body = result.data;
    next();
  };
}

// Same as `validate`, but for the query string. On success it replaces req.query with
// the parsed, typed value (writable in Express 4) so controllers get coerced params.
export function validateQuery<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      sendError(res, 400, 'Validation failed', toFieldErrors(result.error.issues));
      return;
    }
    req.query = result.data as typeof req.query;
    next();
  };
}

// Same as `validate`, but for route params (e.g. `/:slug`). On success it replaces
// req.params with the parsed, typed value so controllers get validated segments.
export function validateParams<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      sendError(res, 400, 'Validation failed', toFieldErrors(result.error.issues));
      return;
    }
    req.params = result.data as typeof req.params;
    next();
  };
}
