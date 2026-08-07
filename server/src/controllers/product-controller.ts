// Thin product controllers: read the (already validated) query, call the service,
// and shape the response envelope.
import type { Request, Response } from 'express';

import {
  type CreateProductInput,
  type ProductIdParam,
  type ProductListQuery,
  type ProductSlugParam,
  type UpdateProductInput,
} from '@kicks/shared';

import { HttpError } from '../lib/http-error.js';
import { sendSuccess } from '../lib/response.js';
import { uploadImage } from '../lib/cloudinary.js';
import {
  createProduct,
  deleteProductById,
  getProductBySlug,
  listProducts,
  updateProductById,
} from '../services/product-service.js';

export async function listProductsController(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as ProductListQuery;
  const result = await listProducts(query);
  sendSuccess(res, 200, result);
}

export async function getProductController(req: Request, res: Response): Promise<void> {
  const { slug } = req.params as ProductSlugParam;
  const product = await getProductBySlug(slug);
  sendSuccess(res, 200, product);
}

// --- Admin (create / update / delete / image upload) — gated by requireAuth + requireAdmin.

export async function createProductController(req: Request, res: Response): Promise<void> {
  const input = req.body as CreateProductInput;
  const product = await createProduct(input);
  sendSuccess(res, 201, product);
}

export async function updateProductController(req: Request, res: Response): Promise<void> {
  const { id } = req.params as ProductIdParam;
  const input = req.body as UpdateProductInput;
  const product = await updateProductById(id, input);
  sendSuccess(res, 200, product);
}

export async function deleteProductController(req: Request, res: Response): Promise<void> {
  const { id } = req.params as ProductIdParam;
  await deleteProductById(id);
  sendSuccess(res, 200, { id });
}

export async function uploadImageController(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    throw new HttpError(400, 'An image file is required');
  }
  const url = await uploadImage(req.file.buffer);
  sendSuccess(res, 201, { url });
}
