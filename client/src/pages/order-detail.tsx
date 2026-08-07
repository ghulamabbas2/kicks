// Single order from history. Shows the full record: line items, shipping address, and the
// two independent status fields (see docs/payments.md) — order (fulfillment) status and
// payment status. Auth-guarded; a 404 (missing or not owned) renders the not-found view so
// a user can't probe another account's orders.
import { Link, Navigate, useParams } from 'react-router';

import type { PublicOrder } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/use-auth';
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/order-status-badge';
import { useOrder } from '@/features/orders/use-order';
import { formatDate, formatPaymentMethod, formatPrice } from '@/lib/format';

function paymentNote(order: PublicOrder): string {
  if (order.paymentMethod === 'cod') {
    return 'Pay in cash when your order arrives.';
  }
  return order.paymentStatus === 'paid'
    ? 'Payment received.'
    : 'Payment is processing. We’ll confirm it shortly.';
}

export function OrderDetailPage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const { order, loading, notFound, error } = useOrder(id);

  if (!authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <Link
        to="/orders"
        className="font-mono text-[11px] tracking-widest text-concrete uppercase transition-colors hover:text-orange"
      >
        ← All orders
      </Link>

      {authLoading || loading ? (
        <p className="py-20 text-center font-mono text-sm text-concrete">Loading your order…</p>
      ) : notFound ? (
        <div className="mt-6 flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-20 text-center">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Order not found
          </h1>
          <p className="max-w-sm text-sm text-concrete">
            We couldn’t find that order. It may belong to another account.
          </p>
          <Button asChild variant="outline" className="font-mono text-xs">
            <Link to="/orders">Back to your orders</Link>
          </Button>
        </div>
      ) : error || !order ? (
        <p
          role="alert"
          className="mt-6 border border-destructive/40 bg-destructive/5 px-3 py-6 text-center font-mono text-xs text-destructive"
        >
          Something went wrong loading your order. Please try again.
        </p>
      ) : (
        <>
          <header className="mt-4 border-b border-border pb-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                  Order #{order.id.slice(-8)}
                </p>
                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  {formatDate(order.createdAt)}
                </h1>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>
          </header>

          <ul className="mt-6 divide-y divide-border">
            {order.items.map((item) => (
              <li key={`${item.productId}-${item.size}`} className="flex gap-4 py-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="size-16 shrink-0 border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">{item.name}</p>
                  <p className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                    Size {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-sm text-ink">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
            <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">
              Total
            </span>
            <span className="font-display text-2xl font-extrabold text-ink">
              {formatPrice(order.total)}
            </span>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="grid content-start gap-1 border border-border p-6">
              <h2 className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                Payment
              </h2>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm text-ink">{formatPaymentMethod(order.paymentMethod)}</span>
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
              <p className="mt-1 text-sm text-concrete">{paymentNote(order)}</p>
            </div>

            <div className="grid content-start gap-1 border border-border p-6">
              <h2 className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                Shipping to
              </h2>
              <p className="mt-2 text-sm text-ink">{order.shippingAddress.fullName}</p>
              <p className="text-sm text-concrete">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
              </p>
              <p className="text-sm text-concrete">
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
              <p className="text-sm text-concrete">{order.shippingAddress.country}</p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
