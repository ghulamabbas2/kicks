// Cart contracts shared by the client and server. The cart is scoped to the signed-in
// user (see docs/database.md); a line is identified by its product + chosen size, and its
// quantity may never exceed that size's stock — enforced server-side in the service layer.
import { z } from 'zod';

/**
 * One line of a hydrated cart. Price, name, image and `availableStock` reflect the
 * *current* product (the cart stores only product + size + quantity); `lineTotal` is
 * `price * quantity`.
 */
export interface PublicCartItem {
  productId: string;
  /** Product slug, for linking back to the detail page. */
  slug: string;
  name: string;
  image: string;
  /** Current unit price in whole currency units (USD). */
  price: number;
  /** Chosen US size (e.g. 9.5). */
  size: number;
  quantity: number;
  /** `price * quantity`. */
  lineTotal: number;
  /** Units currently in stock for this size — the quantity ceiling for this line. */
  availableStock: number;
}

/** A user's cart, as returned by every cart endpoint. */
export interface PublicCart {
  items: PublicCartItem[];
  /** Sum of every line total, in whole currency units (USD). */
  total: number;
  /** Sum of every line quantity (used for the header badge). */
  itemCount: number;
}

/** Body contract for `POST /api/cart/items` — add a product/size to the cart. */
export const CartAddItemSchema = z.object({
  productId: z.string().min(1, 'A product is required'),
  size: z.number(),
  quantity: z.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1'),
});
export type CartAddItemInput = z.infer<typeof CartAddItemSchema>;

/** Body contract for `PATCH /api/cart/items/:productId/:size` — set a line's quantity. */
export const CartUpdateItemSchema = z.object({
  quantity: z.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1'),
});
export type CartUpdateItemInput = z.infer<typeof CartUpdateItemSchema>;

/**
 * Route-param contract for the line endpoints. `size` is coerced from its string form in
 * the path (it may be fractional, e.g. `9.5`); the controller receives a typed number.
 */
export const CartItemParamsSchema = z.object({
  productId: z.string().min(1, 'A product is required'),
  size: z.coerce.number(),
});
export type CartItemParams = z.infer<typeof CartItemParamsSchema>;
