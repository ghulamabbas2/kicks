// Thin admin stats controller: call the service, shape the response envelope. Access is
// enforced by requireAuth + requireAdmin on the route, so this operates across all users'
// data (see docs/admin.md).
import type { Request, Response } from 'express';

import { sendSuccess } from '../lib/response.js';
import { getAdminStats } from '../services/stats-service.js';

export async function getAdminStatsController(_req: Request, res: Response): Promise<void> {
  const stats = await getAdminStats();
  sendSuccess(res, 200, stats);
}
