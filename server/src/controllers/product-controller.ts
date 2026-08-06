// Thin product controllers: read the (already validated) query, call the service,
// and shape the response envelope.
import type { Request, Response } from 'express';

import { type ProductListQuery } from '@kicks/shared';

import { sendSuccess } from '../lib/response.js';
import { listProducts } from '../services/product-service.js';

export async function listProductsController(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as ProductListQuery;
  const result = await listProducts(query);
  sendSuccess(res, 200, result);
}
