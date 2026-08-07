// Admin order detail: the full record for one order — line items, totals, customer, and
// shipping address — plus the admin controls to advance fulfillment status (restricted to
// legal transitions) and mark a COD order paid. Mutations run through useAdminOrder, which
// refreshes the order after each change; a toast confirms the outcome. Access is gated by
// <RequireAdmin> on the route and re-checked by the server on every write.
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';

import { ORDER_STATUS_TRANSITIONS, type AdminOrder, type OrderStatus } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/order-status-badge';
import { useAdminOrder } from '@/features/admin/use-admin-order';
import { formatDate, formatPaymentMethod, formatPrice } from '@/lib/format';

function AdminControls({
  order,
  onUpdateStatus,
  onMarkPaid,
}: {
  order: AdminOrder;
  onUpdateStatus: (status: OrderStatus) => Promise<void>;
  onMarkPaid: () => Promise<void>;
}): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const nextStatuses = ORDER_STATUS_TRANSITIONS[order.status];
  const canMarkPaid = order.paymentMethod === 'cod' && order.paymentStatus === 'pending';

  async function run(action: () => Promise<void>): Promise<void> {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid content-start gap-3 border border-border p-6">
      <h2 className="font-mono text-[11px] tracking-widest text-concrete uppercase">Manage</h2>
      <div className="flex flex-wrap items-center gap-3">
        {nextStatuses.length > 0 ? (
          <Select
            value=""
            disabled={busy}
            onValueChange={(value) => void run(() => onUpdateStatus(value as OrderStatus))}
          >
            <SelectTrigger
              size="sm"
              aria-label="Change order status"
              className="w-[170px] rounded-none font-mono text-[11px] tracking-widest uppercase"
            >
              <SelectValue placeholder="Change status…" />
            </SelectTrigger>
            <SelectContent className="rounded-none">
              {nextStatuses.map((status) => (
                <SelectItem
                  key={status}
                  value={status}
                  className="font-mono text-[11px] tracking-widest uppercase"
                >
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">
            No further status changes
          </span>
        )}
        {canMarkPaid && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void run(onMarkPaid)}
            className="rounded-none font-mono text-[11px] tracking-widest uppercase"
          >
            Mark paid
          </Button>
        )}
      </div>
    </div>
  );
}

export function AdminOrderDetailPage(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { order, loading, notFound, error, updateStatus, markPaid } = useAdminOrder(id);

  async function handleUpdateStatus(status: OrderStatus): Promise<void> {
    try {
      await updateStatus(status);
      toast.success(`Status changed to ${status}`);
    } catch {
      toast.error('Could not update order status');
    }
  }

  async function handleMarkPaid(): Promise<void> {
    try {
      await markPaid();
      toast.success('Order marked paid');
    } catch {
      toast.error('Could not mark order paid');
    }
  }

  return (
    <section>
      <Link
        to="/admin/orders"
        className="font-mono text-[11px] tracking-widest text-concrete uppercase transition-colors hover:text-orange"
      >
        ← All orders
      </Link>

      {loading ? (
        <p className="py-20 text-center font-mono text-sm text-concrete">Loading order…</p>
      ) : notFound ? (
        <div className="mt-6 flex flex-col items-center gap-4 border border-dashed border-border py-20 text-center">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Order not found
          </h1>
          <p className="max-w-sm text-sm text-concrete">
            We couldn’t find that order. It may have been removed.
          </p>
          <Button asChild variant="outline" className="rounded-none font-mono text-xs">
            <Link to="/admin/orders">Back to orders</Link>
          </Button>
        </div>
      ) : error || !order ? (
        <p
          role="alert"
          className="mt-6 border border-destructive/40 bg-destructive/5 px-3 py-6 text-center font-mono text-xs text-destructive"
        >
          Something went wrong loading this order. Please try again.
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
            <AdminControls
              order={order}
              onUpdateStatus={handleUpdateStatus}
              onMarkPaid={handleMarkPaid}
            />

            <div className="grid content-start gap-1 border border-border p-6">
              <h2 className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                Payment
              </h2>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm text-ink">{formatPaymentMethod(order.paymentMethod)}</span>
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
            </div>

            <div className="grid content-start gap-1 border border-border p-6">
              <h2 className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                Customer
              </h2>
              <p className="mt-2 text-sm text-ink">{order.customer.name}</p>
              <p className="font-mono text-[11px] tracking-wide text-concrete lowercase">
                {order.customer.email}
              </p>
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
              <p className="mt-1 text-sm text-concrete">{order.shippingAddress.phone}</p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
