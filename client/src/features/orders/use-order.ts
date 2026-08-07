import { useEffect, useState } from 'react';

import type { PublicOrder } from '@kicks/shared';

import { ApiError, api } from '@/lib/api';

interface UseOrderState {
  order: PublicOrder | null;
  loading: boolean;
  /** True when the id matched no order the user owns (404) — the page renders a not-found view. */
  notFound: boolean;
  /** Any other failure (network / 500), shown as a generic error. */
  error: string | null;
}

/**
 * Fetches a single order by id for the detail page. The server returns 404 both for a
 * missing id and for an order owned by another account, so `notFound` covers both — a
 * user can never tell one from the other. Refetches when the id changes; a cleanup guard
 * drops responses from a superseded request.
 */
export function useOrder(id: string | undefined): UseOrderState {
  const [state, setState] = useState<UseOrderState>({
    order: null,
    loading: true,
    notFound: false,
    error: null,
  });

  useEffect(() => {
    if (!id) {
      setState({ order: null, loading: false, notFound: true, error: null });
      return;
    }

    let active = true;
    setState({ order: null, loading: true, notFound: false, error: null });

    async function load(): Promise<void> {
      try {
        const order = await api.get<PublicOrder>(`/orders/${id}`);
        if (active) {
          setState({ order, loading: false, notFound: false, error: null });
        }
      } catch (error) {
        if (!active) {
          return;
        }
        if (error instanceof ApiError && error.status === 404) {
          setState({ order: null, loading: false, notFound: true, error: null });
          return;
        }
        const message =
          error instanceof ApiError
            ? error.message
            : 'Could not load this order. Please try again.';
        setState({ order: null, loading: false, notFound: false, error: message });
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  return state;
}
