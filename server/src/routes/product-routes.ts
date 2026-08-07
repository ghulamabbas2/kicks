// Product endpoints under /api/products. The two GETs are public (see docs/api.md); the
// query string / slug param is validated at the boundary, so controllers get typed input.
// The write routes are admin-only — gated by requireAuth + requireAdmin, then validated.
import { Router } from 'express';

import {
  CreateProductSchema,
  ProductIdParamSchema,
  ProductListQuerySchema,
  ProductSlugParamSchema,
  UpdateProductSchema,
} from '@kicks/shared';

import {
  createProductController,
  deleteProductController,
  getProductController,
  listProductsController,
  updateProductController,
  uploadImageController,
} from '../controllers/product-controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { requireAdmin } from '../middleware/require-admin.js';
import { requireAuth } from '../middleware/require-auth.js';
import { uploadSingle } from '../middleware/upload.js';
import { validate, validateParams, validateQuery } from '../middleware/validate.js';

export const productRouter = Router();

productRouter.get('/', validateQuery(ProductListQuerySchema), asyncHandler(listProductsController));

// Admin image upload. Registered before '/:slug' can never shadow it (different method),
// but grouped here with the other write routes for clarity.
productRouter.post(
  '/uploads',
  requireAuth,
  requireAdmin,
  uploadSingle,
  asyncHandler(uploadImageController),
);

productRouter.post(
  '/',
  requireAuth,
  requireAdmin,
  validate(CreateProductSchema),
  asyncHandler(createProductController),
);

productRouter.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  validateParams(ProductIdParamSchema),
  validate(UpdateProductSchema),
  asyncHandler(updateProductController),
);

productRouter.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  validateParams(ProductIdParamSchema),
  asyncHandler(deleteProductController),
);

// Registered after '/' so the literal list route is never shadowed by the slug param.
productRouter.get(
  '/:slug',
  validateParams(ProductSlugParamSchema),
  asyncHandler(getProductController),
);
