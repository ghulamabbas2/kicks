// Product endpoints under /api/products. Both routes are public (see docs/api.md); the
// query string / slug param is validated at the boundary, so controllers get typed input.
import { Router } from 'express';

import { ProductListQuerySchema, ProductSlugParamSchema } from '@kicks/shared';

import { getProductController, listProductsController } from '../controllers/product-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { validateParams, validateQuery } from '../middleware/validate.js';

export const productRouter = Router();

productRouter.get('/', validateQuery(ProductListQuerySchema), asyncHandler(listProductsController));

// Registered after '/' so the literal list route is never shadowed by the slug param.
productRouter.get(
  '/:slug',
  validateParams(ProductSlugParamSchema),
  asyncHandler(getProductController),
);
