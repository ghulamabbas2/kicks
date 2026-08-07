// Product business logic. `listProducts` applies the (already validated) filter/sort/
// pagination query and returns a page of PublicProducts plus pagination metadata.
import { isValidObjectId } from 'mongoose';

import type {
  CreateProductInput,
  ProductCategory,
  ProductListQuery,
  ProductListResult,
  ProductSort,
  PublicProduct,
  UpdateProductInput,
} from '@kicks/shared';

import { deleteImages } from '../lib/cloudinary.js';
import { HttpError } from '../lib/http-error.js';
import { Product } from '../models/product.js';

// Fallback gradient shown behind a product image (the admin form no longer collects it).
const DEFAULT_SWATCH = 'from-zinc-200 to-zinc-400';

const SORT_ORDER: Record<ProductSort, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
};

export async function listProducts(query: ProductListQuery): Promise<ProductListResult> {
  const { category, sort, page, limit } = query;

  const filter: { category?: ProductCategory } = {};
  if (category) {
    filter.category = category;
  }

  const [total, docs] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort(SORT_ORDER[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .exec(),
  ]);

  return {
    products: docs.map((doc) => doc.toPublic()),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Fetches a single product by its unique slug for the public detail page. Throws a
 * 404 HttpError when no product matches, so the central error handler returns the
 * uniform not-found envelope.
 */
export async function getProductBySlug(slug: string): Promise<PublicProduct> {
  const doc = await Product.findOne({ slug }).exec();
  if (!doc) {
    throw new HttpError(404, 'Product not found');
  }
  return doc.toPublic();
}

/** Turns a product name into a URL-friendly slug (used when the admin leaves slug blank). */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Mongo raises code 11000 on a unique-index (slug) collision. */
function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 11000
  );
}

/**
 * Creates a product (admin only). Derives the slug from the name when omitted, and maps a
 * duplicate-slug collision to a 409 so the client can show a field-level message.
 */
export async function createProduct(input: CreateProductInput): Promise<PublicProduct> {
  const slug = input.slug ?? slugify(input.name);
  const image = input.image ?? input.images[0];
  if (!image) {
    throw new HttpError(400, 'At least one image is required');
  }
  const swatch = input.swatch ?? DEFAULT_SWATCH;
  try {
    const doc = await Product.create({ ...input, slug, image, swatch });
    return doc.toPublic();
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new HttpError(409, 'A product with this slug already exists');
    }
    throw error;
  }
}

/** Updates a product by id (admin only). Unknown id → 404; duplicate slug → 409. */
export async function updateProductById(
  id: string,
  input: UpdateProductInput,
): Promise<PublicProduct> {
  if (!isValidObjectId(id)) {
    throw new HttpError(404, 'Product not found');
  }
  // Keep the primary image in sync when the gallery changes but no explicit primary is set.
  const update: UpdateProductInput = { ...input };
  const firstImage = input.images?.[0];
  if (!input.image && firstImage) {
    update.image = firstImage;
  }
  try {
    const doc = await Product.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).exec();
    if (!doc) {
      throw new HttpError(404, 'Product not found');
    }
    return doc.toPublic();
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }
    if (isDuplicateKeyError(error)) {
      throw new HttpError(409, 'A product with this slug already exists');
    }
    throw error;
  }
}

/** Deletes a product by id (admin only). Unknown id → 404. */
export async function deleteProductById(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new HttpError(404, 'Product not found');
  }
  const doc = await Product.findByIdAndDelete(id).exec();
  if (!doc) {
    throw new HttpError(404, 'Product not found');
  }
  // Clean up the product's Cloudinary images (best-effort — a storage hiccup must not
  // fail the delete, and non-Cloudinary URLs are skipped inside deleteImages).
  const imageUrls = [...new Set([doc.image, ...doc.images])];
  try {
    await deleteImages(imageUrls);
  } catch (error) {
    console.error('[products] failed to delete Cloudinary images for', id, error);
  }
}
