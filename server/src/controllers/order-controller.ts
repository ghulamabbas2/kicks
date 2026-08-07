// Thin order controllers: read the authenticated user + already-validated input, call the
// service, and shape the response envelope. All routes are gated by requireAuth, which
// guarantees req.user — but we narrow defensively (as the cart controllers do).
import type { Request, Response } from 'express';

import type { CreateOrderInput } from '@kicks/shared';

import { sendError, sendSuccess } from '../lib/response.js';
import { createOrder, getOrder, listOrders } from '../services/order-service.js';

export async function createOrderController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  const input = req.body as CreateOrderInput;
  const result = await createOrder(req.user.id, input);
  sendSuccess(res, 201, result);
}

export async function listOrdersController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  const orders = await listOrders(req.user.id);
  sendSuccess(res, 200, orders);
}

export async function getOrderController(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 401, 'Authentication required');
    return;
  }
  const { id } = req.params as { id: string };
  const order = await getOrder(req.user.id, id);
  sendSuccess(res, 200, order);
}
