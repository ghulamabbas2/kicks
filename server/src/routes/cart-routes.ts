// Cart endpoints under /api/cart. Every route is Customer-tier (see docs/api.md): the
// whole router is gated by requireAuth, and bodies/params are validated at the boundary so
// controllers get typed input. A line is addressed by product id + size in the path.
import { Router } from 'express';

import { CartAddItemSchema, CartItemParamsSchema, CartUpdateItemSchema } from '@kicks/shared';

import {
  addItemController,
  getCartController,
  removeItemController,
  updateItemController,
} from '../controllers/cart-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { requireAuth } from '../middleware/require-auth.js';
import { validate, validateParams } from '../middleware/validate.js';

export const cartRouter = Router();

cartRouter.use(requireAuth);

cartRouter.get('/', asyncHandler(getCartController));

cartRouter.post('/items', validate(CartAddItemSchema), asyncHandler(addItemController));

cartRouter.patch(
  '/items/:productId/:size',
  validateParams(CartItemParamsSchema),
  validate(CartUpdateItemSchema),
  asyncHandler(updateItemController),
);

cartRouter.delete(
  '/items/:productId/:size',
  validateParams(CartItemParamsSchema),
  asyncHandler(removeItemController),
);
