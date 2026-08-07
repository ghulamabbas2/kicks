// Order confirmation — shown after an order is placed (or after a Stripe redirect back).
// Loads the order by id (scoped to the signed-in user server-side) and reflects whatever
// the server reports: COD stays "pay on delivery"; a Stripe order shows "payment received"
// once the webhook has marked it paid, otherwise "processing".
import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import type { PublicOrder } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/use-auth';
import { ApiError, api } from '@/lib/api';
import { formatPrice } from '@/lib/format';

function paymentNote(order: PublicOrder): string {
  if (order.paymentMethod === 'cod') {
    return 'Pay in cash when your order arrives.';
  }
  return order.paymentStatus === 'paid'
    ? 'Payment received. Your order is being prepared.'
    : 'Payment is processing. We’ll confirm it shortly.';
}

export function OrderConfirmationPage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [status, setStatus] = useState<'loading' | 'error' | 'notfound' | 'ready'>('loading');

  useEffect(() => {
    if (!id) return;
    let active = true;
    setStatus('loading');
    async function load(): Promise<void> {
      try {
        const next = await api.get<PublicOrder>(`/orders/${id}`);
        if (!active) return;
        setOrder(next);
        setStatus('ready');
      } catch (error) {
        if (!active) return;
        setStatus(error instanceof ApiError && error.status === 404 ? 'notfound' : 'error');
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  if (!authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      {status === 'loading' ? (
        <p className="py-20 text-center font-mono text-sm text-concrete">Loading your order…</p>
      ) : status === 'notfound' ? (
        <div className="flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-20 text-center">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Order not found
          </h1>
          <p className="max-w-sm text-sm text-concrete">
            We couldn’t find that order. It may belong to another account.
          </p>
          <Button asChild variant="outline" className="font-mono text-xs">
            <Link to="/shop">Back to shop</Link>
          </Button>
        </div>
      ) : status === 'error' || !order ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-6 text-center font-mono text-xs text-destructive"
        >
          Something went wrong loading your order. Please try again.
        </p>
      ) : (
        <>
          <header className="border-b border-border pb-6">
            <p className="font-mono text-[11px] tracking-widest text-orange uppercase">
              Order placed
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Thanks — you’re all set.
            </h1>
            <p className="mt-3 text-sm text-concrete">{paymentNote(order)}</p>
            <p className="mt-1 font-mono text-[11px] tracking-widest text-concrete uppercase">
              Order #{order.id.slice(-8)}
            </p>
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

          <div className="mt-6 grid gap-1 border border-border p-6">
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

          <Button
            asChild
            size="lg"
            className="mt-8 w-full rounded-none bg-ink font-mono text-sm tracking-widest text-paper uppercase hover:bg-orange"
          >
            <Link to="/shop">Continue shopping</Link>
          </Button>
        </>
      )}
    </section>
  );
}
