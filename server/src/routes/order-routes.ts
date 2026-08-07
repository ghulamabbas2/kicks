// Order endpoints under /api/orders. The whole router is gated by requireAuth; customer
// routes are scoped to the signed-in user, and the /admin/* routes additionally require the
// admin role (see docs/api.md, docs/admin.md). Placement is rate-limited (see docs/security.md)
// and every body/param is validated at the boundary.
import { Router } from 'express';

import { CreateOrderSchema, OrderIdParamSchema, UpdateOrderStatusSchema } from '@kicks/shared';

import {
  createOrderController,
  getOrderController,
  listAllOrdersController,
  listOrdersController,
  markOrderPaidController,
  updateOrderStatusController,
} from '../controllers/order-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { checkoutRateLimiter } from '../lib/rate-limit.js';
import { requireAdmin } from '../middleware/require-admin.js';
import { requireAuth } from '../middleware/require-auth.js';
import { validate, validateParams } from '../middleware/validate.js';

export const orderRouter = Router();

orderRouter.use(requireAuth);

orderRouter.post(
  '/',
  checkoutRateLimiter,
  validate(CreateOrderSchema),
  asyncHandler(createOrderController),
);

orderRouter.get('/', asyncHandler(listOrdersController));

// Admin order management. Registered before the customer `GET /:id` so the literal `/admin`
// segment is never captured by the id param. Each route re-checks the admin role.
orderRouter.get('/admin', requireAdmin, asyncHandler(listAllOrdersController));

orderRouter.patch(
  '/admin/:id/status',
  requireAdmin,
  validateParams(OrderIdParamSchema),
  validate(UpdateOrderStatusSchema),
  asyncHandler(updateOrderStatusController),
);

orderRouter.patch(
  '/admin/:id/payment',
  requireAdmin,
  validateParams(OrderIdParamSchema),
  asyncHandler(markOrderPaidController),
);

orderRouter.get('/:id', asyncHandler(getOrderController));
