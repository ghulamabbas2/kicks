import { useEffect, useState } from 'react';

import type { PublicProduct } from '@kicks/shared';

import { ApiError, api } from '@/lib/api';

interface UseProductState {
  product: PublicProduct | null;
  loading: boolean;
  /** True when the slug matched no product (404) — the page renders a not-found view. */
  notFound: boolean;
  /** Any other failure (network / 500), shown as a generic error. */
  error: string | null;
}

/**
 * Fetches a single product by slug for the detail page. Refetches when the slug changes;
 * a cleanup guard drops responses from a superseded request. A 404 is surfaced as
 * `notFound` (an expected state), everything else as `error`.
 */
export function useProduct(slug: string | undefined): UseProductState {
  const [state, setState] = useState<UseProductState>({
    product: null,
    loading: true,
    notFound: false,
    error: null,
  });

  useEffect(() => {
    if (!slug) {
      setState({ product: null, loading: false, notFound: true, error: null });
      return;
    }

    let active = true;
    setState({ product: null, loading: true, notFound: false, error: null });

    async function load(): Promise<void> {
      try {
        const product = await api.get<PublicProduct>(`/products/${slug}`);
        if (active) {
          setState({ product, loading: false, notFound: false, error: null });
        }
      } catch (error) {
        if (!active) {
          return;
        }
        if (error instanceof ApiError && error.status === 404) {
          setState({ product: null, loading: false, notFound: true, error: null });
          return;
        }
        const message =
          error instanceof ApiError
            ? error.message
            : 'Could not load this product. Please try again.';
        setState({ product: null, loading: false, notFound: false, error: message });
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  return state;
}
