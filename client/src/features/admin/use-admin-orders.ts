// Admin order data + mutations. Loads every order for the table and exposes the two admin
// actions — advance fulfillment status, and mark a COD order paid — against the admin order
// API. State is held locally (the app has no query cache); callers refresh after a mutation.
import { useCallback, useEffect, useState } from 'react';

import type { AdminOrder, OrderStatus } from '@kicks/shared';

import { api } from '@/lib/api';

interface UseAdminOrders {
  orders: AdminOrder[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateStatus: (id: string, status: OrderStatus) => Promise<AdminOrder>;
  markPaid: (id: string) => Promise<AdminOrder>;
}

export function useAdminOrders(): UseAdminOrders {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.get<AdminOrder[]>('/orders/admin');
      setOrders(result);
    } catch {
      setError('Could not load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const updateStatus = useCallback(
    (id: string, status: OrderStatus): Promise<AdminOrder> =>
      api.patch<AdminOrder>(`/orders/admin/${id}/status`, { status }),
    [],
  );

  const markPaid = useCallback(
    (id: string): Promise<AdminOrder> => api.patch<AdminOrder>(`/orders/admin/${id}/payment`),
    [],
  );

  return { orders, loading, error, refresh, updateStatus, markPaid };
}
