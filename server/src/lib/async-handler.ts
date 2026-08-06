// Wraps an async route handler so a rejected promise is forwarded to Express's
// error middleware instead of crashing the request (Express 4 doesn't do this).
import type { NextFunction, Request, Response } from 'express';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export function asyncHandler(handler: AsyncHandler) {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res, next).catch(next);
  };
}
