// Admin dashboard contract shared by the client and server. A read-only snapshot of
// high-level store metrics (see docs/admin.md). Revenue counts money actually collected —
// orders whose `paymentStatus` is `paid` — independent of fulfillment status
// (see docs/payments.md). Admin-only: aggregated across all users' orders.
import type { OrderStatus } from './order.js';

/** High-level store metrics for the admin dashboard landing page. */
export interface AdminStats {
  /** Total catalog products. */
  totalProducts: number;
  /** Total orders placed, across all users and statuses. */
  totalOrders: number;
  /** Order count per fulfillment status — every status present, 0 when none. */
  ordersByStatus: Record<OrderStatus, number>;
  /** Sum of `total` over paid orders, in whole currency units (USD). */
  paidRevenue: number;
}
