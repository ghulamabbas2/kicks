import { Link, useParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductDetail } from '@/features/catalog/product-detail';
import { useProduct } from '@/features/catalog/use-product';

function DetailSkeleton(): React.JSX.Element {
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <Skeleton className="aspect-square w-full rounded-md" />
      <div className="space-y-4">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-11 w-40" />
      </div>
    </div>
  );
}

function NotFound(): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-20 text-center">
      <p className="font-mono text-[11px] tracking-widest text-concrete uppercase">Error 404</p>
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
        This pair isn&rsquo;t on the board
      </h1>
      <p className="max-w-sm text-pretty text-sm text-concrete">
        We couldn&rsquo;t find that product. It may have sold through or the link is off.
      </p>
      <Button asChild variant="outline" className="font-mono text-xs">
        <Link to="/shop">Back to the catalog</Link>
      </Button>
    </div>
  );
}

export function ProductPage(): React.JSX.Element {
  const { slug } = useParams();
  const { product, loading, notFound, error } = useProduct(slug);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      {loading ? (
        <DetailSkeleton />
      ) : notFound ? (
        <NotFound />
      ) : error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-8 text-center">
          <p className="font-mono text-sm text-destructive">{error}</p>
        </div>
      ) : product ? (
        <ProductDetail product={product} />
      ) : null}
    </section>
  );
}
