import { useEffect, useState } from 'react';

import type { ProductListQuery, ProductListResult } from '@kicks/shared';

import { ApiError, api } from '@/lib/api';

interface UseProductsState {
  result: ProductListResult | null;
  loading: boolean;
  error: string | null;
}

function toQueryString(query: ProductListQuery): string {
  const params = new URLSearchParams();
  if (query.category) {
    params.set('category', query.category);
  }
  params.set('sort', query.sort);
  params.set('page', String(query.page));
  params.set('limit', String(query.limit));
  return params.toString();
}

/**
 * Fetches a page of products for the given (already parsed) query. Refetches whenever
 * the query changes; a cleanup guard drops responses from a superseded request.
 */
export function useProducts(query: ProductListQuery): UseProductsState {
  const [state, setState] = useState<UseProductsState>({
    result: null,
    loading: true,
    error: null,
  });

  const queryString = toQueryString(query);

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    async function load(): Promise<void> {
      try {
        const result = await api.get<ProductListResult>(`/products?${queryString}`);
        if (active) {
          setState({ result, loading: false, error: null });
        }
      } catch (error) {
        if (!active) {
          return;
        }
        const message =
          error instanceof ApiError ? error.message : 'Could not load products. Please try again.';
        setState({ result: null, loading: false, error: message });
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [queryString]);

  return state;
}
