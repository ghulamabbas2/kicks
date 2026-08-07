// Product contracts shared by the client and server. The listing query is validated
// against the same Zod schema on both sides so the catalog UI and the API agree on
// what a valid request looks like (see docs/api.md, docs/errors-and-validation.md).
import { z } from 'zod';

/** The catalog categories a product can belong to. */
export const PRODUCT_CATEGORIES = ['running', 'lifestyle', 'basketball', 'trail'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

/** Sort options for the product listing. `newest` is the default. */
export const PRODUCT_SORTS = ['newest', 'price_asc', 'price_desc'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

/** A single size variant of a product, carrying its own stock level. */
export interface ProductVariant {
  /** US size (e.g. 9.5). */
  size: number;
  /** Units in stock for this size; 0 means sold out. */
  stock: number;
}

/**
 * The product shape safe to expose over the API and hold on the client.
 * Mirrors the storefront card + detail needs; no internal DB fields.
 */
export interface PublicProduct {
  id: string;
  name: string;
  /** URL-friendly identifier, unique per product. */
  slug: string;
  /** Marketing copy shown on the product detail page. */
  description: string;
  /** Price in whole currency units (USD). */
  price: number;
  /** Primary product image URL (used on the catalog card). */
  image: string;
  /** Gallery image URLs shown on the detail page; `image` is typically the first. */
  images: string[];
  /** Tailwind gradient classes shown behind the image (loading / fallback). */
  swatch: string;
  /** Sneaker style code, printed on the box label (e.g. "KX-142-ORG"). */
  styleCode: string;
  /** Human-readable colorway name (e.g. "Ember / Bone"). */
  colorway: string;
  /** Hex dots shown as the colorway swatch, ordered light → dark. */
  colorwayDots: [string, string, string];
  category: ProductCategory;
  variants: ProductVariant[];
}

/**
 * Query contract for `GET /api/products`. Every param is optional; numeric params are
 * coerced from their string form in the query string. Validated at the route boundary.
 */
export const ProductListQuerySchema = z.object({
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  sort: z.enum(PRODUCT_SORTS).default('newest'),
  page: z.coerce
    .number()
    .int('Page must be a whole number')
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: z.coerce
    .number()
    .int('Limit must be a whole number')
    .min(1, 'Limit must be at least 1')
    .max(48, 'Limit cannot exceed 48')
    .default(12),
});
export type ProductListQuery = z.infer<typeof ProductListQuerySchema>;

/**
 * Route-param contract for `GET /api/products/:slug`. Validated at the boundary so the
 * controller receives a non-empty slug string.
 */
export const ProductSlugParamSchema = z.object({
  slug: z.string().min(1, 'A product slug is required'),
});
export type ProductSlugParam = z.infer<typeof ProductSlugParamSchema>;

/** A hex color like `#1a1a1a` or `#abc`. */
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** A URL-friendly slug: lowercase words joined by single hyphens. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * A single size variant with its own stock. Both are non-negative; stock is a whole
 * number. Validated on the admin form and re-validated by the server (docs/admin.md).
 */
export const ProductVariantSchema = z.object({
  size: z.number({ invalid_type_error: 'Size is required' }).min(0, 'Size cannot be negative'),
  stock: z
    .number({ invalid_type_error: 'Stock is required' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative'),
});

/**
 * The full editable product payload. Every required Product field is captured so a
 * created product renders correctly on the storefront. `slug` is optional — the server
 * derives it from the name when omitted. Prices and per-size stock are non-negative.
 */
export const CreateProductSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120, 'Name is too long'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(SLUG_PATTERN, 'Use lowercase letters, numbers, and hyphens')
    .optional(),
  description: z.string().trim().min(1, 'Description is required'),
  price: z.number({ invalid_type_error: 'Price is required' }).min(0, 'Price cannot be negative'),
  // The primary image is optional on input — the server derives it from the first of
  // `images` when omitted. At least one image is required.
  image: z.string().url('Each image must be a valid URL').optional(),
  images: z
    .array(z.string().url('Each image must be a valid URL'))
    .min(1, 'Upload at least one image'),
  // Tailwind gradient shown behind the image; optional — the server defaults it.
  swatch: z.string().trim().optional(),
  styleCode: z.string().trim().min(1, 'Style code is required'),
  colorway: z.string().trim().min(1, 'Colorway is required'),
  colorwayDots: z
    .array(z.string().regex(HEX_COLOR, 'Use a hex color like #1a1a1a'))
    .length(3, 'Provide exactly 3 colors'),
  category: z.enum(PRODUCT_CATEGORIES),
  variants: z.array(ProductVariantSchema).min(1, 'Add at least one size variant'),
});
export type CreateProductInput = z.infer<typeof CreateProductSchema>;

/** PATCH payload — every field optional; the same rules apply to whatever is provided. */
export const UpdateProductSchema = CreateProductSchema.partial();
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;

/** Route-param contract for admin `/:id` product routes (admin acts by id, not slug). */
export const ProductIdParamSchema = z.object({
  id: z.string().min(1, 'A product id is required'),
});
export type ProductIdParam = z.infer<typeof ProductIdParamSchema>;

/** Pagination metadata returned alongside a page of products. */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** The `data` payload of a successful `GET /api/products` response. */
export interface ProductListResult {
  products: PublicProduct[];
  pagination: Pagination;
}
