import type { PublicProduct } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import { ProductCard } from './product-card';

type CatalogGridProps = {
  products: PublicProduct[];
  loading: boolean;
  /** Skeleton count while loading — matches the page size so layout doesn't jump. */
  skeletonCount: number;
  /** Clears filters back to the full catalog; shown in the empty state. */
  onReset: () => void;
};

const GRID = 'grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4';

function CardSkeleton(): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-md border border-border bg-card">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="space-y-2 border-t border-border px-3 py-3">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}

export function CatalogGrid({
  products,
  loading,
  skeletonCount,
  onReset,
}: CatalogGridProps): React.JSX.Element {
  if (loading) {
    return (
      <div className={GRID}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-20 text-center">
        <p className="font-mono text-[11px] tracking-widest text-concrete uppercase">No matches</p>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">
          No pairs fit this filter
        </h2>
        <p className="max-w-sm text-pretty text-sm text-concrete">
          Nothing in the current selection. Clear the filter to see the full lineup.
        </p>
        <Button variant="outline" onClick={onReset} className="font-mono text-xs">
          Reset filters
        </Button>
      </div>
    );
  }

  return (
    <div className={GRID}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
