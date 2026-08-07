// A single order for the admin detail page. The admin API exposes the full order only
// through the list endpoint (each row is a complete AdminOrder), so this loads that list
// and picks the requested id — a missing id renders the not-found view. Also exposes the
// two admin mutations plus a refresh so the detail controls stay in sync after a change.
import { useCallback, useEffect, useState } from 'react';

import type { AdminOrder, OrderStatus } from '@kicks/shared';

import { api } from '@/lib/api';

interface UseAdminOrder {
  order: AdminOrder | null;
  loading: boolean;
  /** True when the id matched no order — the page renders a not-found view. */
  notFound: boolean;
  /** Any other failure (network / 500), shown as a generic error. */
  error: string | null;
  refresh: () => Promise<void>;
  updateStatus: (status: OrderStatus) => Promise<void>;
  markPaid: () => Promise<void>;
}

export function useAdminOrder(id: string | undefined): UseAdminOrder {
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    if (!id) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const orders = await api.get<AdminOrder[]>('/orders/admin');
      const match = orders.find((o) => o.id === id) ?? null;
      setOrder(match);
      setNotFound(match === null);
    } catch {
      setError('Could not load this order. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const updateStatus = useCallback(
    async (status: OrderStatus): Promise<void> => {
      if (!id) {
        return;
      }
      await api.patch<AdminOrder>(`/orders/admin/${id}/status`, { status });
      await refresh();
    },
    [id, refresh],
  );

  const markPaid = useCallback(async (): Promise<void> => {
    if (!id) {
      return;
    }
    await api.patch<AdminOrder>(`/orders/admin/${id}/payment`);
    await refresh();
  }, [id, refresh]);

  return { order, loading, notFound, error, refresh, updateStatus, markPaid };
}
