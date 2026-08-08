// Admin dashboard stats. Aggregates high-level metrics across all users' orders — reached
// only through admin-gated routes (see docs/admin.md). Revenue counts money collected:
// orders whose `paymentStatus` is `paid`, independent of fulfillment status
// (see docs/payments.md).
import { ORDER_STATUSES, type AdminStats, type OrderStatus } from '@kicks/shared';

import { Order } from '../models/order.js';
import { Product } from '../models/product.js';

/** A 0-filled count for every fulfillment status, so absent statuses still render as 0. */
function emptyStatusCounts(): Record<OrderStatus, number> {
  return Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0])) as Record<
    OrderStatus,
    number
  >;
}

/**
 * Computes the admin dashboard snapshot: total products, total orders, order counts per
 * fulfillment status, and revenue from paid orders. The four queries are independent, so
 * they run in parallel.
 */
export async function getAdminStats(): Promise<AdminStats> {
  const [totalProducts, totalOrders, statusGroups, revenueGroups] = await Promise.all([
    Product.countDocuments().exec(),
    Order.countDocuments().exec(),
    Order.aggregate<{ _id: OrderStatus; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]).exec(),
    Order.aggregate<{ _id: null; revenue: number }>([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]).exec(),
  ]);

  const ordersByStatus = emptyStatusCounts();
  for (const group of statusGroups) {
    ordersByStatus[group._id] = group.count;
  }

  return {
    totalProducts,
    totalOrders,
    ordersByStatus,
    paidRevenue: revenueGroups[0]?.revenue ?? 0,
  };
}
