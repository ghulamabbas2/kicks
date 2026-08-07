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

/**
 * Allowed order-status transitions ("cancel until shipped", see docs/payments.md). An order
 * moves forward through the fulfillment chain and can be cancelled any time before it ships;
 * `delivered` and `cancelled` are terminal. This is the single source of truth for both the
 * server (which rejects illegal transitions) and the client (which offers only legal ones).
 */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

/** Whether an order may move from `from` to `to` under the transition rules above. */
export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}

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

/** The customer an order belongs to, as surfaced to admins (never a password). */
export interface AdminOrderCustomer {
  id: string;
  name: string;
  email: string;
}

/**
 * An order as seen in the admin console: everything on a `PublicOrder` plus who placed it
 * and when it was last updated. Admin-only — the customer endpoints never return this.
 */
export interface AdminOrder extends PublicOrder {
  customer: AdminOrderCustomer;
  /** ISO timestamp the order was last updated (e.g. its last status change). */
  updatedAt: string;
}

/**
 * Body contract for `PATCH /api/orders/admin/:id/status`. Only checks the value is a known
 * status; whether the *transition* is legal depends on the order's current status and is
 * enforced in the service (see canTransitionOrderStatus).
 */
export const UpdateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});
export type UpdateOrderStatusInput = z.infer<typeof UpdateOrderStatusSchema>;

/** Route-param contract for admin `/:id` order routes (admin acts by id). */
export const OrderIdParamSchema = z.object({
  id: z.string().min(1, 'An order id is required'),
});
export type OrderIdParam = z.infer<typeof OrderIdParamSchema>;
