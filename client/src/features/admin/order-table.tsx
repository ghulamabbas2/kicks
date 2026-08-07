// Admin order data table: one row per order with customer, total, payment method, and the
// two independent status fields (see docs/payments.md). Fulfillment status is advanced
// through an inline Select restricted to the legal next states (ORDER_STATUS_TRANSITIONS);
// a COD order still awaiting payment gets a "Mark paid" action. Both call back to the page,
// which runs the mutation, refreshes, and toasts. The row's id links to the detail view.
import { useState } from 'react';
import { Link } from 'react-router';

import { ORDER_STATUS_TRANSITIONS, type AdminOrder, type OrderStatus } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/order-status-badge';
import { formatDate, formatPaymentMethod, formatPrice } from '@/lib/format';

const HEAD_CLASS = 'font-mono text-[11px] tracking-widest text-concrete uppercase';

export function OrderTable({
  orders,
  onUpdateStatus,
  onMarkPaid,
}: {
  orders: AdminOrder[];
  onUpdateStatus: (order: AdminOrder, status: OrderStatus) => Promise<void>;
  onMarkPaid: (order: AdminOrder) => Promise<void>;
}): React.JSX.Element {
  // Id of the row with a mutation in flight, so its controls disable until it settles.
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function run(order: AdminOrder, action: () => Promise<void>): Promise<void> {
    setPendingId(order.id);
    try {
      await action();
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="overflow-x-auto border border-border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={HEAD_CLASS}>Order</TableHead>
            <TableHead className={HEAD_CLASS}>Customer</TableHead>
            <TableHead className={`text-right ${HEAD_CLASS}`}>Total</TableHead>
            <TableHead className={HEAD_CLASS}>Payment</TableHead>
            <TableHead className={HEAD_CLASS}>Status</TableHead>
            <TableHead className={`text-right ${HEAD_CLASS}`}>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const busy = pendingId === order.id;
            const nextStatuses = ORDER_STATUS_TRANSITIONS[order.status];
            const canMarkPaid = order.paymentMethod === 'cod' && order.paymentStatus === 'pending';
            return (
              <TableRow key={order.id}>
                <TableCell>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="group inline-block"
                    aria-label={`View order ${order.id.slice(-8)}`}
                  >
                    <p className="font-mono text-[11px] tracking-widest text-concrete uppercase group-hover:text-orange">
                      #{order.id.slice(-8)}
                    </p>
                    <p className="mt-0.5 text-sm text-ink group-hover:text-orange">
                      {formatDate(order.createdAt)}
                    </p>
                  </Link>
                </TableCell>
                <TableCell>
                  <p className="truncate text-sm text-ink">{order.customer.name}</p>
                  <p className="truncate font-mono text-[11px] tracking-wide text-concrete lowercase">
                    {order.customer.email}
                  </p>
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-ink">
                  {formatPrice(order.total)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-sm text-ink">
                      {formatPaymentMethod(order.paymentMethod)}
                    </span>
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col items-start gap-2">
                    <OrderStatusBadge status={order.status} />
                    {nextStatuses.length > 0 && (
                      <Select
                        value=""
                        disabled={busy}
                        onValueChange={(value) =>
                          void run(order, () => onUpdateStatus(order, value as OrderStatus))
                        }
                      >
                        <SelectTrigger
                          size="sm"
                          aria-label={`Change status for order ${order.id.slice(-8)}`}
                          className="w-[150px] rounded-none font-mono text-[11px] tracking-widest uppercase"
                        >
                          <SelectValue placeholder="Change to…" />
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
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    {canMarkPaid ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void run(order, () => onMarkPaid(order))}
                        className="rounded-none font-mono text-[11px] tracking-widest uppercase"
                      >
                        Mark paid
                      </Button>
                    ) : (
                      <span aria-hidden="true" className="font-mono text-xs text-concrete/50">
                        —
                      </span>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
