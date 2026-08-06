// The single, last-registered error handler. Logs full context server-side and
// returns a safe envelope to the client — never a raw message or stack.
import type { NextFunction, Request, Response } from 'express';

import { HttpError } from '../lib/http-error.js';
import { sendError } from '../lib/response.js';

// Express identifies error handlers by their four-arg signature, so `next` must
// stay in the list even though it is unused here.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message);
    return;
  }

  console.error('[error]', req.method, req.originalUrl, err);
  sendError(res, 500, 'Something went wrong');
}
