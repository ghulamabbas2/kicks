import type { PaymentMethod } from '@kicks/shared';

/** Formats a whole-dollar price as USD with no trailing cents (e.g. 129 → "$129"). */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(price);
}

/** Formats an ISO timestamp as a short calendar date (e.g. "Aug 7, 2026"). */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso));
}

/** Human label for a payment method (e.g. "stripe" → "Card"). */
export function formatPaymentMethod(method: PaymentMethod): string {
  return method === 'cod' ? 'Cash on delivery' : 'Card';
}
