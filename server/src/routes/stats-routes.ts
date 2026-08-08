// Admin stats endpoint under /api/admin/stats. A read-only dashboard snapshot spanning both
// products and orders, so it lives in its own router rather than a single resource router.
// Gated by requireAuth + requireAdmin (see docs/api.md, docs/admin.md).
import { Router } from 'express';

import { getAdminStatsController } from '../controllers/stats-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { requireAdmin } from '../middleware/require-admin.js';
import { requireAuth } from '../middleware/require-auth.js';

export const statsRouter = Router();

statsRouter.get('/', requireAuth, requireAdmin, asyncHandler(getAdminStatsController));
