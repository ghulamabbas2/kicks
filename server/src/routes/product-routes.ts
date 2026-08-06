// Product endpoints under /api/products. Listing is public (see docs/api.md); the
// query string is validated at the boundary, so the controller gets typed params.
import { Router } from 'express';

import { ProductListQuerySchema } from '@kicks/shared';

import { listProductsController } from '../controllers/product-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { validateQuery } from '../middleware/validate.js';

export const productRouter = Router();

productRouter.get('/', validateQuery(ProductListQuerySchema), asyncHandler(listProductsController));
