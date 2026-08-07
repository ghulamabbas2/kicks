// A single lazily-loaded Stripe.js instance, shared by every Elements provider. The
// publishable key is safe to ship to the browser (only VITE_-prefixed vars are exposed).
// `loadStripe` returns a promise that resolves to null when the key is missing, letting the
// UI show a clear "payments unavailable" message instead of crashing.
import { loadStripe, type Stripe } from '@stripe/stripe-js';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!publishableKey) {
    return Promise.resolve(null);
  }
  if (!stripePromise) {
    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
}
