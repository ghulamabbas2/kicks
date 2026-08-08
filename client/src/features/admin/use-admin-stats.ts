// Admin dashboard stats. Loads the read-only store snapshot from the admin stats API.
// State is held locally (the app has no query cache); callers can refresh on demand.
import { useCallback, useEffect, useState } from 'react';

import type { AdminStats } from '@kicks/shared';

import { api } from '@/lib/api';

interface UseAdminStats {
  stats: AdminStats | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useAdminStats(): UseAdminStats {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.get<AdminStats>('/admin/stats');
      setStats(result);
    } catch {
      setError('Could not load dashboard stats. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { stats, loading, error, refresh };
}
