// Order history — the signed-in customer's past orders, newest first. Each row links to
// the detail view and surfaces the four at-a-glance facts: date, total, payment method,
// and order status. Auth-guarded like checkout/confirmation: unauthenticated → /login.
import { Link, Navigate } from 'react-router';

import type { PublicOrder } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/use-auth';
import { OrderStatusBadge } from '@/features/orders/order-status-badge';
import { useOrders } from '@/features/orders/use-orders';
import { formatDate, formatPaymentMethod, formatPrice } from '@/lib/format';

function itemCountLabel(order: PublicOrder): string {
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return `${count} ${count === 1 ? 'item' : 'items'}`;
}

function OrderRow({ order }: { order: PublicOrder }): React.JSX.Element {
  return (
    <Link
      to={`/orders/${order.id}`}
      className="group grid grid-cols-2 gap-4 py-5 transition-colors hover:bg-secondary/40 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:px-2"
    >
      <div className="col-span-2 sm:col-span-1">
        <p className="font-mono text-[11px] tracking-widest text-concrete uppercase">
          {formatDate(order.createdAt)} · #{order.id.slice(-8)}
        </p>
        <p className="mt-1 text-sm text-ink group-hover:text-orange">
          {itemCountLabel(order)} · {formatPaymentMethod(order.paymentMethod)}
        </p>
      </div>

      <OrderStatusBadge status={order.status} />

      <span className="font-display text-lg font-extrabold text-ink sm:text-xl">
        {formatPrice(order.total)}
      </span>

      <span
        className="hidden font-mono text-[11px] tracking-widest text-concrete uppercase transition-colors group-hover:text-orange sm:inline"
        aria-hidden="true"
      >
        View →
      </span>
    </Link>
  );
}

export function OrdersPage(): React.JSX.Element {
  const { user, loading: authLoading } = useAuth();
  const { orders, loading, error } = useOrders();

  if (!authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
      <header className="mb-8 flex items-baseline justify-between border-b border-border pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Your orders
        </h1>
        {orders.length > 0 && (
          <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        )}
      </header>

      {authLoading || loading ? (
        <p className="py-20 text-center font-mono text-sm text-concrete">Loading your orders…</p>
      ) : error ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-6 text-center font-mono text-xs text-destructive"
        >
          {error}
        </p>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-20 text-center">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            No orders yet
          </h2>
          <p className="max-w-sm text-pretty text-sm text-concrete">
            When you place an order, it’ll show up here. Find something worth lacing up.
          </p>
          <Button asChild variant="outline" className="font-mono text-xs">
            <Link to="/shop">Start shopping</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderRow order={order} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
