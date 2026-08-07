// Order endpoints under /api/orders. Every route is Customer-tier (see docs/api.md): the
// whole router is gated by requireAuth and scoped to the signed-in user. Placement is
// rate-limited (see docs/security.md) and its body validated at the boundary.
import { Router } from 'express';

import { CreateOrderSchema } from '@kicks/shared';

import {
  createOrderController,
  getOrderController,
  listOrdersController,
} from '../controllers/order-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { checkoutRateLimiter } from '../lib/rate-limit.js';
import { requireAuth } from '../middleware/require-auth.js';
import { validate } from '../middleware/validate.js';

export const orderRouter = Router();

orderRouter.use(requireAuth);

orderRouter.post(
  '/',
  checkoutRateLimiter,
  validate(CreateOrderSchema),
  asyncHandler(createOrderController),
);

orderRouter.get('/', asyncHandler(listOrdersController));

orderRouter.get('/:id', asyncHandler(getOrderController));
