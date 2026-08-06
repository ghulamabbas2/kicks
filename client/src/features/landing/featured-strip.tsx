import { Link } from 'react-router';

import type { ProductListQuery } from '@kicks/shared';

import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from '@/features/catalog/product-card';
import { useProducts } from '@/features/catalog/use-products';

// The newest few pairs — a teaser row that links through to the full catalog.
const FEATURED_QUERY: ProductListQuery = { sort: 'newest', page: 1, limit: 4 };

function TeaserSkeleton(): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-md border border-border bg-card">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="space-y-2 border-t border-border px-3 py-3">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function FeaturedStrip(): React.JSX.Element | null {
  const { result, loading, error } = useProducts(FEATURED_QUERY);
  const products = result?.products ?? [];

  // A teaser is optional chrome — if the catalog is empty or unreachable, drop the
  // whole section rather than showing a broken row.
  if (!loading && (error || products.length === 0)) {
    return null;
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="font-mono text-xs tracking-widest text-concrete uppercase">
            {loading
              ? 'New this week'
              : `${String(products.length).padStart(2, '0')} in the lineup`}
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            This week&rsquo;s pairs
          </h2>
        </div>
        <Link
          to="/shop"
          className="shrink-0 font-mono text-sm tracking-wide text-ink underline-offset-4 hover:underline"
        >
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {loading
          ? Array.from({ length: FEATURED_QUERY.limit }, (_, i) => <TeaserSkeleton key={i} />)
          : products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}
