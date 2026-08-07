// Stripe payment step. The order already exists (server-created, `pending`); here the
// customer confirms the PaymentIntent with Stripe's Payment Element. A client-side success
// is only a UI hint — the order is marked paid solely by the verified webhook (see
// docs/payments.md), so on success we route to the confirmation page and let it reflect
// whatever the server reports.
import { useState } from 'react';

import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import type { StripeElementsOptions } from '@stripe/stripe-js';

import { Button } from '@/components/ui/button';

import { getStripe } from './stripe';

const stripePromise = getStripe();

function PaymentForm({
  orderId,
  onSuccess,
}: {
  orderId: string;
  onSuccess: () => void;
}): React.JSX.Element {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (!stripe || !elements) return;

    setError(null);
    setSubmitting(true);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message ?? 'Please check your payment details.');
      setSubmitting(false);
      return;
    }

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Only used for redirect-based methods (e.g. 3-D Secure); cards stay on-page.
        return_url: `${window.location.origin}/order/${orderId}`,
      },
      redirect: 'if_required',
    });

    if (confirmError) {
      setError(confirmError.message ?? 'Payment could not be completed.');
      setSubmitting(false);
      return;
    }

    onSuccess();
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-6">
      {error ? (
        <p
          role="alert"
          className="border border-destructive/40 bg-destructive/5 px-3 py-2 font-mono text-xs text-destructive"
        >
          {error}
        </p>
      ) : null}

      <PaymentElement />

      <Button
        type="submit"
        size="lg"
        disabled={!stripe || submitting}
        className="h-11 rounded-none bg-ink font-mono text-sm tracking-widest text-paper uppercase hover:bg-orange"
      >
        {submitting ? 'Processing…' : 'Pay now'}
      </Button>
    </form>
  );
}

export function StripePayment({
  clientSecret,
  orderId,
  onSuccess,
}: {
  clientSecret: string;
  orderId: string;
  onSuccess: () => void;
}): React.JSX.Element {
  const options: StripeElementsOptions = {
    clientSecret,
    appearance: { theme: 'flat', variables: { borderRadius: '0px' } },
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <PaymentForm orderId={orderId} onSuccess={onSuccess} />
    </Elements>
  );
}
