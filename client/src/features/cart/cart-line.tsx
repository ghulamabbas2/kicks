// One row of the cart: thumbnail, name + size, a quantity stepper bounded by the size's
// available stock, the line total, and a remove control. Every mutation goes through
// useCart (which replaces cart state from the server response); failures surface as toasts.
import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import type { PublicCartItem } from '@kicks/shared';

import { ApiError } from '@/lib/api';
import { formatPrice } from '@/lib/format';

import { useCart } from './use-cart';

/** Trims a US size to its shortest label: 9 → "9", 9.5 → "9.5". */
function sizeLabel(size: number): string {
  return Number.isInteger(size) ? String(size) : size.toFixed(1);
}

export function CartLine({ item }: { item: PublicCartItem }): React.JSX.Element {
  const { updateQuantity, removeItem } = useCart();
  const [pending, setPending] = useState(false);

  const atMin = item.quantity <= 1;
  const atMax = item.quantity >= item.availableStock;

  async function changeQuantity(next: number): Promise<void> {
    setPending(true);
    try {
      await updateQuantity(item.productId, item.size, next);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not update quantity.');
    } finally {
      setPending(false);
    }
  }

  async function remove(): Promise<void> {
    setPending(true);
    try {
      await removeItem(item.productId, item.size);
      // On success this line unmounts, so there's no state left to reset.
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not remove item.');
      setPending(false);
    }
  }

  return (
    <div className="flex gap-4 py-6">
      <Link to={`/products/${item.slug}`} className="shrink-0">
        <img
          src={item.image}
          alt={item.name}
          className="size-24 rounded-md border border-border object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link
              to={`/products/${item.slug}`}
              className="font-display text-base font-bold text-ink transition-colors hover:text-orange"
            >
              {item.name}
            </Link>
            <p className="mt-1 font-mono text-[11px] tracking-widest text-concrete uppercase">
              US {sizeLabel(item.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void remove()}
            disabled={pending}
            aria-label={`Remove ${item.name} from cart`}
            className="text-concrete transition-colors hover:text-ink disabled:opacity-40"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div className="inline-flex items-center border border-ink/20">
            <button
              type="button"
              onClick={() => void changeQuantity(item.quantity - 1)}
              disabled={pending || atMin}
              aria-label="Decrease quantity"
              className="grid size-8 place-items-center text-ink transition-colors hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-30"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-9 text-center font-mono text-sm tabular-nums text-ink">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => void changeQuantity(item.quantity + 1)}
              disabled={pending || atMax}
              aria-label="Increase quantity"
              className="grid size-8 place-items-center text-ink transition-colors hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-30"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
          <span className="font-mono text-sm text-ink">{formatPrice(item.lineTotal)}</span>
        </div>

        {atMax && (
          <p className="mt-2 text-right font-mono text-[10px] tracking-wide text-concrete">
            Max stock reached
          </p>
        )}
      </div>
    </div>
  );
}
