import { Link } from 'react-router';

import { cn } from '@/lib/utils';

import { formatPrice, type Product } from './data';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps): React.JSX.Element {
  return (
    <Link
      to="/shop"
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

        <div className="flex items-start justify-between gap-3 border-t border-border px-3 py-3">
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
          <span className="shrink-0 font-mono text-sm text-ink">{formatPrice(product.price)}</span>
        </div>
      </div>
    </Link>
  );
}
