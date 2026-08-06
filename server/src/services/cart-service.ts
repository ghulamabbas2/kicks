// Cart business logic. Every operation is scoped to the signed-in user's id (never taken
// from client input, per docs/database.md) and returns a hydrated PublicCart. The stock
// ceiling — a line's quantity may never exceed the chosen size's stock — is enforced here,
// since Zod at the route boundary can't see live inventory.
import { Types, type HydratedDocument } from 'mongoose';

import type { CartAddItemInput, PublicCart, PublicCartItem } from '@kicks/shared';

import { HttpError } from '../lib/http-error.js';
import { Cart, type CartDocument } from '../models/cart.js';
import { Product } from '../models/product.js';

const EMPTY_CART: PublicCart = { items: [], total: 0, itemCount: 0 };

/**
 * Builds a PublicCart from a cart document: loads every referenced product in one query,
 * drops lines whose product no longer exists, and computes per-line and cart totals from
 * the live product price and stock.
 */
async function toPublicCart(cart: HydratedDocument<CartDocument> | null): Promise<PublicCart> {
  if (!cart || cart.items.length === 0) {
    return EMPTY_CART;
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } }).exec();
  const byId = new Map(products.map((product) => [product._id.toString(), product] as const));

  const items: PublicCartItem[] = [];
  for (const line of cart.items) {
    const product = byId.get(line.product.toString());
    if (!product) {
      continue; // product was deleted — drop the orphaned line
    }
    const variant = product.variants.find((v) => v.size === line.size);
    items.push({
      productId: product._id.toString(),
      slug: product.slug,
      name: product.name,
      image: product.image,
      price: product.price,
      size: line.size,
      quantity: line.quantity,
      lineTotal: product.price * line.quantity,
      availableStock: variant?.stock ?? 0,
    });
  }

  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, total, itemCount };
}

/**
 * Loads the product + the matching size variant, or throws: 404 if the product id is
 * invalid/missing, 400 if the product carries no such size. The variant's `stock` is the
 * ceiling every caller checks against.
 */
async function requireVariant(productId: string, size: number): Promise<{ stock: number }> {
  if (!Types.ObjectId.isValid(productId)) {
    throw new HttpError(404, 'Product not found');
  }
  const product = await Product.findById(productId).exec();
  if (!product) {
    throw new HttpError(404, 'Product not found');
  }
  const variant = product.variants.find((v) => v.size === size);
  if (!variant) {
    throw new HttpError(400, 'That size is not available for this product');
  }
  return { stock: variant.stock };
}

/** Returns the signed-in user's cart, hydrated. Empty (never 404) when they have none. */
export async function getCart(userId: string): Promise<PublicCart> {
  const cart = await Cart.findOne({ user: userId }).exec();
  return toPublicCart(cart);
}

/**
 * Adds a product/size to the cart, or increments the matching line if it already exists.
 * Rejects with 400 when the resulting quantity would exceed the size's stock.
 */
export async function addItem(userId: string, input: CartAddItemInput): Promise<PublicCart> {
  const { productId, size, quantity } = input;
  const { stock } = await requireVariant(productId, size);

  const cart =
    (await Cart.findOne({ user: userId }).exec()) ?? new Cart({ user: userId, items: [] });
  const existing = cart.items.find(
    (item) => item.product.toString() === productId && item.size === size,
  );
  const nextQuantity = (existing?.quantity ?? 0) + quantity;
  if (nextQuantity > stock) {
    throw new HttpError(400, `Only ${stock} in stock for that size`);
  }

  if (existing) {
    existing.quantity = nextQuantity;
  } else {
    cart.items.push({ product: new Types.ObjectId(productId), size, quantity });
  }
  await cart.save();
  return toPublicCart(cart);
}

/**
 * Sets an existing line's quantity. 404 if the line (or its product) isn't in the cart;
 * 400 if the requested quantity exceeds the size's stock.
 */
export async function updateItem(
  userId: string,
  productId: string,
  size: number,
  quantity: number,
): Promise<PublicCart> {
  const { stock } = await requireVariant(productId, size);
  if (quantity > stock) {
    throw new HttpError(400, `Only ${stock} in stock for that size`);
  }

  const cart = await Cart.findOne({ user: userId }).exec();
  const line = cart?.items.find(
    (item) => item.product.toString() === productId && item.size === size,
  );
  if (!cart || !line) {
    throw new HttpError(404, 'That item is not in your cart');
  }
  line.quantity = quantity;
  await cart.save();
  return toPublicCart(cart);
}

/** Removes a line from the cart. A no-op (returns the cart) when the line isn't present. */
export async function removeItem(
  userId: string,
  productId: string,
  size: number,
): Promise<PublicCart> {
  const cart = await Cart.findOne({ user: userId }).exec();
  if (!cart) {
    return EMPTY_CART;
  }
  cart.items = cart.items.filter(
    (item) => !(item.product.toString() === productId && item.size === size),
  );
  await cart.save();
  return toPublicCart(cart);
}
