// Gates admin routes: runs after requireAuth (which attaches req.user) and rejects any
// caller without the `admin` role. Authorization is enforced here on the server — the
// client role check is only a UX convenience (see docs/admin.md, docs/auth.md).
import type { NextFunction, Request, Response } from 'express';

import { sendError } from '../lib/response.js';

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role !== 'admin') {
    sendError(res, 403, 'Admin access required');
    return;
  }
  next();
}
