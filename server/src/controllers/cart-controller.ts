// Thin cart controllers: read the authenticated user + already-validated input, call the
// service, and shape the response envelope. All routes are gated by requireAuth, which
// guarantees req.user — but we narrow defensively (as meController does).
import type { Request, Response } from 'express';

import {
  type CartAddItemInput,
  type CartItemParams,
  type CartUpdateItemInput,
} from '@kicks/shared';

import { sendError, sendSuccess } from '../lib/response.js';
import { addItem, getCart, removeItem, updateItem } from '../services/cart-service.js';

export async function getCartController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  const cart = await getCart(req.user.id);
  sendSuccess(res, 200, cart);
}

export async function addItemController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  const input = req.body as CartAddItemInput;
  const cart = await addItem(req.user.id, input);
  sendSuccess(res, 201, cart);
}

export async function updateItemController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  const { productId, size } = req.params as unknown as CartItemParams;
  const { quantity } = req.body as CartUpdateItemInput;
  const cart = await updateItem(req.user.id, productId, size, quantity);
  sendSuccess(res, 200, cart);
}

export async function removeItemController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  const { productId, size } = req.params as unknown as CartItemParams;
  const cart = await removeItem(req.user.id, productId, size);
  sendSuccess(res, 200, cart);
}
