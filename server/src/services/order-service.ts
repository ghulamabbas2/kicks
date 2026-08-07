// Order business logic. Every operation is scoped to the signed-in user's id (never taken
// from client input, per docs/database.md). Placement re-validates the cart against live
// inventory — the client is never trusted for contents, prices, or totals — and payment is
// confirmed server-side only (COD stays pending; Stripe is marked paid solely by the
// verified webhook, per docs/payments.md).
import { Types } from 'mongoose';

import type { CreateOrderInput, CreateOrderResult, PublicOrder } from '@kicks/shared';

import { HttpError } from '../lib/http-error.js';
import { stripe } from '../lib/stripe.js';
import { Cart } from '../models/cart.js';
import { Order } from '../models/order.js';
import { Product } from '../models/product.js';
import type { OrderItemSubdocument } from '../models/order.js';

/** A line resolved against a live product, ready to be snapshotted onto the order. */
interface ResolvedLine {
  productId: Types.ObjectId;
  size: number;
  quantity: number;
}

/**
 * Atomically decrements a size variant's stock, but only if at least `quantity` remains.
 * Returns false (without changing anything) when the guard fails — the caller treats that
 * as "out of stock", which also protects against oversell under concurrent checkouts.
 */
async function tryDecrementStock(
  productId: Types.ObjectId,
  size: number,
  quantity: number,
): Promise<boolean> {
  const result = await Product.updateOne(
    { _id: productId, variants: { $elemMatch: { size, stock: { $gte: quantity } } } },
    { $inc: { 'variants.$.stock': -quantity } },
  ).exec();
  return result.modifiedCount === 1;
}

/** Re-adds stock previously decremented — used to roll back a partially placed order. */
async function restoreStock(lines: ResolvedLine[]): Promise<void> {
  await Promise.all(
    lines.map((line) =>
      Product.updateOne(
        { _id: line.productId, 'variants.size': line.size },
        { $inc: { 'variants.$.stock': line.quantity } },
      ).exec(),
    ),
  );
}

/**
 * Places an order from the user's current cart:
 *   1. cart must not be empty,
 *   2. every line must still be in stock (checked against the live product),
 *   3. stock is decremented atomically (rolled back if any line loses a race),
 *   4. the order is created `pending`,
 *   5. COD clears the cart now; Stripe returns a PaymentIntent client secret and defers
 *      clearing the cart until the payment succeeds (via the webhook).
 */
export async function createOrder(
  userId: string,
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  const cart = await Cart.findOne({ user: userId }).exec();
  if (!cart || cart.items.length === 0) {
    throw new HttpError(400, 'Your cart is empty');
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } }).exec();
  const byId = new Map(products.map((product) => [product._id.toString(), product] as const));

  // Build snapshot line items and re-check stock against the live product.
  const items: OrderItemSubdocument[] = [];
  for (const line of cart.items) {
    const product = byId.get(line.product.toString());
    if (!product) {
      throw new HttpError(409, 'A product in your cart is no longer available');
    }
    const variant = product.variants.find((v) => v.size === line.size);
    if (!variant || variant.stock < line.quantity) {
      throw new HttpError(409, `${product.name} (size ${line.size}) is out of stock`);
    }
    items.push({
      product: product._id,
      name: product.name,
      image: product.image,
      size: line.size,
      quantity: line.quantity,
      price: product.price,
      lineTotal: product.price * line.quantity,
    });
  }

  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);

  // Decrement stock atomically; roll back everything if any line loses a race.
  const decremented: ResolvedLine[] = [];
  for (const item of items) {
    const ok = await tryDecrementStock(item.product, item.size, item.quantity);
    if (!ok) {
      await restoreStock(decremented);
      throw new HttpError(409, `${item.name} (size ${item.size}) is out of stock`);
    }
    decremented.push({ productId: item.product, size: item.size, quantity: item.quantity });
  }

  let order;
  try {
    order = await Order.create({
      user: new Types.ObjectId(userId),
      items,
      total,
      shippingAddress: input.shippingAddress,
      paymentMethod: input.paymentMethod,
      status: 'pending',
      paymentStatus: 'pending',
    });
  } catch (error) {
    await restoreStock(decremented);
    throw error;
  }

  // Clear the cart now, for both methods: the order exists and stock is already
  // decremented, so those items have left the bag. (Payment is still confirmed separately —
  // COD stays pending; Stripe is marked paid by the webhook.)
  cart.items = [];
  await cart.save();

  if (input.paymentMethod === 'cod') {
    return { order: order.toPublic() };
  }

  // Stripe: create the PaymentIntent (amount in the smallest currency unit — cents), tag it
  // with the order id so the webhook can find the order, and hand the client its secret.
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      metadata: { orderId: order._id.toString(), userId },
    });
    order.stripePaymentIntentId = paymentIntent.id;
    await order.save();
    return { order: order.toPublic(), clientSecret: paymentIntent.client_secret ?? undefined };
  } catch (error) {
    await restoreStock(decremented);
    await order.deleteOne();
    throw error;
  }
}

/** Returns one of the user's orders, or 404. Scoped to the signed-in user. */
export async function getOrder(userId: string, orderId: string): Promise<PublicOrder> {
  if (!Types.ObjectId.isValid(orderId)) {
    throw new HttpError(404, 'Order not found');
  }
  const order = await Order.findOne({ _id: orderId, user: userId }).exec();
  if (!order) {
    throw new HttpError(404, 'Order not found');
  }
  return order.toPublic();
}

/** Lists the signed-in user's orders, newest first. */
export async function listOrders(userId: string): Promise<PublicOrder[]> {
  const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).exec();
  return orders.map((order) => order.toPublic());
}

/**
 * Marks the order behind a Stripe PaymentIntent as paid. Idempotent — a no-op if the order
 * is already paid. Called ONLY from the verified Stripe webhook; the client never sets
 * payment status (see docs/payments.md). (The cart was already emptied at order creation.)
 */
export async function markOrderPaidByPaymentIntent(paymentIntentId: string): Promise<void> {
  const order = await Order.findOne({ stripePaymentIntentId: paymentIntentId }).exec();
  if (!order || order.paymentStatus === 'paid') {
    return;
  }
  order.paymentStatus = 'paid';
  order.status = 'paid';
  await order.save();
}
