// Checkout page — a focused, low-distraction flow (see docs/ui.md). Customer-only: it
// redirects guests to login and an empty bag back to the cart. Two stages: fill the
// shipping address + choose a payment method, then (for Stripe) confirm the payment. COD
// places the order immediately and jumps to the confirmation.
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import type { CreateOrderResult, PaymentMethod, PublicOrder } from '@kicks/shared';

import { CheckoutForm } from '@/features/checkout/checkout-form';
import { OrderSummary } from '@/features/checkout/order-summary';
import { StripePayment } from '@/features/checkout/stripe-payment';
import { useAuth } from '@/features/auth/use-auth';
import { useCart } from '@/features/cart/use-cart';

interface PaymentStage {
  clientSecret: string;
  order: PublicOrder;
}

export function CheckoutPage(): React.JSX.Element {
  const { user, loading: authLoading } = useAuth();
  const { cart, loading: cartLoading, refresh } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState<PaymentStage | null>(null);

  if (authLoading || (user && cartLoading)) {
    return <p className="py-20 text-center font-mono text-sm text-concrete">Loading checkout…</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // An empty bag can't be checked out — but not while we're mid-payment (the cart may
  // already be clearing) or the order is placed.
  if (!payment && cart.items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  function handleOrderCreated(result: CreateOrderResult, method: PaymentMethod): void {
    // The server empties the cart as soon as the order is placed (for both methods), so
    // sync the client bag immediately — the header badge and summary clear right away.
    void refresh();

    if (method === 'stripe' && result.clientSecret) {
      setPayment({ clientSecret: result.clientSecret, order: result.order });
      return;
    }
    // COD (or a Stripe order with no secret — shouldn't happen): straight to confirmation.
    navigate(`/order/${result.order.id}`, { replace: true });
  }

  function handlePaymentSuccess(orderId: string): void {
    void refresh();
    navigate(`/order/${orderId}`, { replace: true });
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <header className="mb-8 border-b border-border pb-6">
        <p className="font-mono text-[11px] tracking-widest text-concrete uppercase">
          Form · CO-01
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {payment ? 'Payment' : 'Checkout'}
        </h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div>
          {payment ? (
            <StripePayment
              clientSecret={payment.clientSecret}
              orderId={payment.order.id}
              onSuccess={() => handlePaymentSuccess(payment.order.id)}
            />
          ) : (
            <CheckoutForm onOrderCreated={handleOrderCreated} />
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          {payment ? (
            <OrderSummary items={payment.order.items} total={payment.order.total} />
          ) : (
            <OrderSummary items={cart.items} total={cart.total} />
          )}
        </aside>
      </div>
    </section>
  );
}
