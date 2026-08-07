// Admin orders view: the data table over every order, with inline controls to advance
// fulfillment status and mark COD orders paid. Mutations run through useAdminOrders, then
// the list refreshes and a toast confirms the outcome. Access is gated by <RequireAdmin> on
// the route; the server re-checks the admin role on every write.
import { toast } from 'sonner';

import type { AdminOrder, OrderStatus } from '@kicks/shared';

import { OrderTable } from '@/features/admin/order-table';
import { useAdminOrders } from '@/features/admin/use-admin-orders';

export function AdminOrdersPage(): React.JSX.Element {
  const { orders, loading, error, refresh, updateStatus, markPaid } = useAdminOrders();

  async function handleUpdateStatus(order: AdminOrder, status: OrderStatus): Promise<void> {
    try {
      await updateStatus(order.id, status);
      await refresh();
      toast.success(`Order #${order.id.slice(-8)} → ${status}`);
    } catch {
      toast.error('Could not update order status');
    }
  }

  async function handleMarkPaid(order: AdminOrder): Promise<void> {
    try {
      await markPaid(order.id);
      await refresh();
      toast.success(`Order #${order.id.slice(-8)} marked paid`);
    } catch {
      toast.error('Could not mark order paid');
    }
  }

  return (
    <section>
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">Orders</h1>
          <p className="mt-1 font-mono text-[11px] tracking-widest text-concrete uppercase">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </p>
        </div>
      </header>

      {loading ? (
        <p className="py-20 text-center font-mono text-sm text-concrete">Loading orders…</p>
      ) : error ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-6 text-center font-mono text-xs text-destructive"
        >
          {error}
        </p>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 border border-dashed border-border py-20 text-center">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            No orders yet
          </h2>
          <p className="max-w-sm text-sm text-concrete">
            Orders placed by customers will show up here.
          </p>
        </div>
      ) : (
        <OrderTable
          orders={orders}
          onUpdateStatus={handleUpdateStatus}
          onMarkPaid={handleMarkPaid}
        />
      )}
    </section>
  );
}
