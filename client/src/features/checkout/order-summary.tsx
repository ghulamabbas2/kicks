// Read-only order summary shown alongside the checkout form, in the same spec-sheet style
// as the cart aside. Works off a plain list of lines + a total, so it renders both the live
// cart (details stage) and the placed order (payment stage, after the cart is emptied).
import { formatPrice } from '@/lib/format';

interface SummaryLine {
  productId: string;
  name: string;
  image: string;
  size: number;
  quantity: number;
  lineTotal: number;
}

export function OrderSummary({
  items,
  total,
}: {
  items: SummaryLine[];
  total: number;
}): React.JSX.Element {
  return (
    <div className="border border-border p-6">
      <h2 className="font-mono text-[11px] tracking-widest text-concrete uppercase">
        Order summary
      </h2>

      <ul className="mt-4 divide-y divide-border">
        {items.map((item) => (
          <li key={`${item.productId}-${item.size}`} className="flex gap-3 py-3">
            <img
              src={item.image}
              alt={item.name}
              className="size-14 shrink-0 border border-border object-cover"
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
        <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">Total</span>
        <span className="font-display text-2xl font-extrabold text-ink">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
