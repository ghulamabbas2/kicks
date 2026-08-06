import { Link } from 'react-router';

import type { PublicProduct } from '@kicks/shared';

import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

type ProductCardProps = {
  product: PublicProduct;
};

/** Trims a US size to its shortest label: 9 → "9", 9.5 → "9.5". */
function sizeLabel(size: number): string {
  return Number.isInteger(size) ? String(size) : size.toFixed(1);
}

export function ProductCard({ product }: ProductCardProps): React.JSX.Element {
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <div className="relative overflow-hidden rounded-md border border-border bg-card transition-colors group-hover:border-ink">
        {/* Style code, printed top-left like a box label */}
        <span className="absolute top-3 left-3 z-10 rounded-sm bg-paper/85 px-1.5 py-0.5 font-mono text-[11px] tracking-wide text-ink backdrop-blur-sm">
          {product.styleCode}
        </span>

        <div
          className={cn('aspect-square w-full overflow-hidden bg-gradient-to-br', product.swatch)}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="border-t border-border px-3 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-display text-sm font-bold tracking-tight text-ink">
                {product.name}
              </h3>
              <p className="mt-1 flex items-center gap-2 font-mono text-[11px] text-concrete">
                <span className="flex items-center gap-1" aria-hidden="true">
                  {product.colorwayDots.map((dot, i) => (
                    <span
                      key={i}
                      className="size-2.5 rounded-full ring-1 ring-black/10"
                      style={{ backgroundColor: dot }}
                    />
                  ))}
                </span>
                {product.colorway}
              </p>
            </div>
            <span className="shrink-0 font-mono text-sm text-ink">
              {formatPrice(product.price)}
            </span>
          </div>

          {/* Size manifest — the spec-sheet detail. Sold-out sizes are struck through. */}
          {product.variants.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1" aria-label="Available sizes">
              {product.variants.map((variant) => {
                const soldOut = variant.stock <= 0;
                return (
                  <li
                    key={variant.size}
                    className={cn(
                      'rounded-sm border px-1.5 py-0.5 font-mono text-[10px] tracking-wide',
                      soldOut
                        ? 'border-border text-concrete/60 line-through'
                        : 'border-ink/15 text-ink',
                    )}
                  >
                    {sizeLabel(variant.size)}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Link>
  );
}
