import { useEffect, useState } from 'react';

import type { PublicOrder } from '@kicks/shared';

import { ApiError, api } from '@/lib/api';

interface UseOrdersState {
  /** The signed-in user's orders, newest first (server-sorted). */
  orders: PublicOrder[];
  loading: boolean;
  /** Any failure (network / 500 / 401), shown as a generic error. */
  error: string | null;
}

/**
 * Fetches the signed-in user's order history for the list page. The server scopes the
 * query to the current user and returns orders newest-first, so no client sorting is
 * needed. A cleanup guard drops responses from a superseded request.
 */
export function useOrders(): UseOrdersState {
  const [state, setState] = useState<UseOrdersState>({
    orders: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    setState({ orders: [], loading: true, error: null });

    async function load(): Promise<void> {
      try {
        const orders = await api.get<PublicOrder[]>('/orders');
        if (active) {
          setState({ orders, loading: false, error: null });
        }
      } catch (error) {
        if (!active) {
          return;
        }
        const message =
          error instanceof ApiError
            ? error.message
            : 'Could not load your orders. Please try again.';
        setState({ orders: [], loading: false, error: message });
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
