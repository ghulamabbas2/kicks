// Helpers that enforce the uniform API response envelope (see docs/api.md):
//   success → { success: true, data }
//   failure → { success: false, error: { message, fields? } }
import type { Response } from 'express';

/** Per-field validation messages, keyed by field name (see docs/errors-and-validation.md). */
export type FieldErrors = Record<string, string>;

export function sendSuccess<T>(res: Response, status: number, data: T): Response {
  return res.status(status).json({ success: true, data });
}

export function sendError(
  res: Response,
  status: number,
  message: string,
  fields?: FieldErrors,
): Response {
  return res.status(status).json({
    success: false,
    error: fields ? { message, fields } : { message },
  });
}
