import { useSearchParams } from 'react-router';

import { ProductListQuerySchema, type ProductCategory, type ProductSort } from '@kicks/shared';

import { Button } from '@/components/ui/button';
import { CatalogGrid } from '@/features/catalog/catalog-grid';
import { CatalogToolbar } from '@/features/catalog/catalog-toolbar';
import { useProducts } from '@/features/catalog/use-products';

const DEFAULTS = ProductListQuerySchema.parse({});

/** Zero-pads a count for the manifest-style labels (7 → "07"). */
function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function ShopPage(): React.JSX.Element {
  const [searchParams, setSearchParams] = useSearchParams();

  // The URL is the source of truth. Fall back to defaults if a param is malformed
  // (the server validates too, so this only guards the client render).
  const parsed = ProductListQuerySchema.safeParse(Object.fromEntries(searchParams));
  const query = parsed.success ? parsed.data : DEFAULTS;

  const { result, loading, error } = useProducts(query);
  const pagination = result?.pagination;

  function update(mutate: (params: URLSearchParams) => void): void {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      mutate(next);
      return next;
    });
  }

  function handleCategoryChange(category: ProductCategory | undefined): void {
    update((params) => {
      if (category) {
        params.set('category', category);
      } else {
        params.delete('category');
      }
      params.delete('page'); // new filter → back to page 1
    });
  }

  function handleSortChange(sort: ProductSort): void {
    update((params) => {
      params.set('sort', sort);
      params.delete('page');
    });
  }

  function goToPage(page: number): void {
    update((params) => {
      params.set('page', String(page));
    });
  }

  function resetFilters(): void {
    setSearchParams({});
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      {/* Header — reads like the top of a spec sheet */}
      <div className="mb-8 border-b border-border pb-6">
        <p className="font-mono text-xs tracking-widest text-concrete uppercase">
          {pagination ? `${pad(pagination.total)} styles` : 'The catalog'}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Every pair, on the board
        </h1>
      </div>

      <div className="mb-8">
        <CatalogToolbar
          category={query.category}
          sort={query.sort}
          onCategoryChange={handleCategoryChange}
          onSortChange={handleSortChange}
        />
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-8 text-center">
          <p className="font-mono text-sm text-destructive">{error}</p>
        </div>
      ) : (
        <CatalogGrid
          products={result?.products ?? []}
          loading={loading}
          skeletonCount={query.limit}
          onReset={resetFilters}
        />
      )}

      {/* Pagination — mono "PAGE 01 / 02" with Prev/Next, disabled at the bounds */}
      {!error && pagination && pagination.totalPages > 1 && (
        <div className="mt-12 flex items-center justify-between border-t border-border pt-6">
          <Button
            variant="outline"
            className="font-mono text-xs"
            disabled={pagination.page <= 1}
            onClick={() => goToPage(pagination.page - 1)}
          >
            ← Prev
          </Button>
          <p className="font-mono text-xs tracking-widest text-concrete uppercase">
            Page {pad(pagination.page)} / {pad(pagination.totalPages)}
          </p>
          <Button
            variant="outline"
            className="font-mono text-xs"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => goToPage(pagination.page + 1)}
          >
            Next →
          </Button>
        </div>
      )}
    </section>
  );
}
