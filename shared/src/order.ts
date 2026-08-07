// Order + checkout contracts shared by the client and server. An order is scoped to the
// signed-in user (see docs/database.md). Payment authority is server-side (see
// docs/payments.md): the client submits only a shipping address + payment method — never
// the cart contents or totals, which the server reads from the user's live cart. Order
// status and payment status are separate fields.
import { z } from 'zod';

/** Fulfillment lifecycle of an order (see docs/payments.md). */
export const ORDER_STATUSES = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Whether money has been collected, independent of fulfillment (see docs/payments.md). */
export const PAYMENT_STATUSES = ['pending', 'paid'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** How the order is paid: Stripe card payment, or cash on delivery. */
export const PAYMENT_METHODS = ['stripe', 'cod'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Where the order ships. Captured on the order at purchase time. */
export const ShippingAddressSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  line1: z.string().trim().min(1, 'Address is required').max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1, 'City is required').max(120),
  state: z.string().trim().min(1, 'State / province is required').max(120),
  postalCode: z.string().trim().min(1, 'Postal code is required').max(20),
  country: z.string().trim().min(1, 'Country is required').max(120),
  phone: z.string().trim().min(1, 'Phone is required').max(40),
});
export type ShippingAddress = z.infer<typeof ShippingAddressSchema>;

/** Body contract for `POST /api/orders` — place an order from the user's current cart. */
export const CreateOrderSchema = z.object({
  shippingAddress: ShippingAddressSchema,
  paymentMethod: z.enum(PAYMENT_METHODS),
});
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;

/**
 * One line of a placed order. Unlike a cart line, these values are *snapshotted* at
 * purchase time — they stay fixed even if the product later changes price or is deleted.
 */
export interface PublicOrderItem {
  productId: string;
  name: string;
  image: string;
  /** Chosen US size (e.g. 9.5). */
  size: number;
  quantity: number;
  /** Unit price at purchase time, in whole currency units (USD). */
  price: number;
  /** `price * quantity`. */
  lineTotal: number;
}

/** A placed order, as returned by the order endpoints. */
export interface PublicOrder {
  id: string;
  items: PublicOrderItem[];
  /** Sum of every line total, in whole currency units (USD). */
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  shippingAddress: ShippingAddress;
  /** ISO timestamp the order was created. */
  createdAt: string;
}

/**
 * Result of `POST /api/orders`. `clientSecret` is present only for Stripe orders — the
 * client uses it to confirm the PaymentIntent with Stripe Elements. COD orders omit it.
 */
export interface CreateOrderResult {
  order: PublicOrder;
  clientSecret?: string;
}
