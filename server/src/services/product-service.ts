// Product business logic. `listProducts` applies the (already validated) filter/sort/
// pagination query and returns a page of PublicProducts plus pagination metadata.
import type {
  ProductCategory,
  ProductListQuery,
  ProductListResult,
  ProductSort,
  PublicProduct,
} from '@kicks/shared';

import { HttpError } from '../lib/http-error.js';
import { Product } from '../models/product.js';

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
