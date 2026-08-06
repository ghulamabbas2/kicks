// Product model — a catalog item indexed by `slug`, holding size variants that each
// carry their own stock. `toPublic()` maps `_id` → `id` and returns the shared
// PublicProduct shape (see docs/database.md).
import { model, Schema, type Model } from 'mongoose';

import {
  PRODUCT_CATEGORIES,
  type ProductCategory,
  type ProductVariant,
  type PublicProduct,
} from '@kicks/shared';

export interface ProductDocument {
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  images: string[];
  swatch: string;
  styleCode: string;
  colorway: string;
  colorwayDots: string[];
  category: ProductCategory;
  variants: ProductVariant[];
}

interface ProductMethods {
  toPublic(): PublicProduct;
}

const variantSchema = new Schema<ProductVariant>(
  {
    size: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
  },
  { _id: false },
);

const productSchema = new Schema<
  ProductDocument,
  Model<ProductDocument, object, ProductMethods>,
  ProductMethods
>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    images: { type: [String], required: true, default: [] },
    swatch: { type: String, required: true },
    styleCode: { type: String, required: true, trim: true },
    colorway: { type: String, required: true, trim: true },
    colorwayDots: {
      type: [String],
      required: true,
      validate: {
        validator: (dots: string[]): boolean => dots.length === 3,
        message: 'colorwayDots must contain exactly 3 colors',
      },
    },
    category: { type: String, enum: PRODUCT_CATEGORIES, required: true },
    variants: { type: [variantSchema], default: [] },
  },
  {
    strict: true,
    timestamps: true,
    methods: {
      toPublic(): PublicProduct {
        return {
          id: this._id.toString(),
          name: this.name,
          slug: this.slug,
          description: this.description,
          price: this.price,
          image: this.image,
          images: [...this.images],
          swatch: this.swatch,
          styleCode: this.styleCode,
          colorway: this.colorway,
          colorwayDots: this.colorwayDots as [string, string, string],
          category: this.category,
          variants: this.variants.map((v) => ({ size: v.size, stock: v.stock })),
        };
      },
    },
  },
);

export const Product = model<ProductDocument, Model<ProductDocument, object, ProductMethods>>(
  'Product',
  productSchema,
);
