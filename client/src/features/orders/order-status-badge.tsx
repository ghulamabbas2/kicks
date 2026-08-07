// Presentational status pills for orders. Both render the same mono-uppercase pill with a
// hairline border and a leading dot, color-mapped onto the Kicks palette (no new tokens).
// Keeping the status→color logic here keeps the list and detail pages free of it.
import type { OrderStatus, PaymentStatus } from '@kicks/shared';

import { cn } from '@/lib/utils';

/** Order fulfillment states → palette color. Progresses concrete → cobalt → orange → ink. */
const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'text-concrete border-concrete/40',
  paid: 'text-cobalt border-cobalt/40',
  processing: 'text-cobalt border-cobalt/40',
  shipped: 'text-orange border-orange/40',
  delivered: 'text-ink border-ink/30',
  cancelled: 'text-destructive border-destructive/40',
};

/** Payment states → palette color. Paid reads settled (cobalt); pending stays muted. */
const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  pending: 'text-concrete border-concrete/40',
  paid: 'text-cobalt border-cobalt/40',
};

function Pill({ label, className }: { label: string; className: string }): React.JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] tracking-widest uppercase',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }): React.JSX.Element {
  return <Pill label={status} className={ORDER_STATUS_STYLES[status]} />;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }): React.JSX.Element {
  return <Pill label={status} className={PAYMENT_STATUS_STYLES[status]} />;
}
