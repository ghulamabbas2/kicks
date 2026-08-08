// Admin dashboard landing page: a read-only snapshot of the store — total products, total
// orders, revenue from paid orders, and a per-status order ledger. Access is gated by
// <RequireAdmin> on the route; the server re-checks the admin role on the stats API.
import { ORDER_STATUSES } from '@kicks/shared';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/features/admin/stat-card';
import { useAdminStats } from '@/features/admin/use-admin-stats';

/** Whole-dollar currency, no cents — order totals are stored in whole USD units. */
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function AdminDashboardPage(): React.JSX.Element {
  const { stats, loading, error, refresh } = useAdminStats();

  return (
    <section>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">Dashboard</h1>
        <p className="mt-1 font-mono text-[11px] tracking-widest text-concrete uppercase">
          Store overview
        </p>
      </header>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 rounded-none" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-4 border border-destructive/40 bg-destructive/5 py-16 text-center">
          <p role="alert" className="font-mono text-xs text-destructive">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="font-mono text-[11px] tracking-widest text-ink uppercase underline underline-offset-4 hover:text-orange"
          >
            Try again
          </button>
        </div>
      ) : stats ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total products" value={stats.totalProducts.toLocaleString('en-US')} />
            <StatCard label="Total orders" value={stats.totalOrders.toLocaleString('en-US')} />
            <StatCard label="Paid revenue" value={currency.format(stats.paidRevenue)} />
          </div>

          <Card className="gap-0 rounded-none border-border py-0 shadow-none">
            <div className="border-b border-border p-5">
              <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                Orders by status
              </span>
            </div>
            <dl className="divide-y divide-border">
              {ORDER_STATUSES.map((status) => {
                const count = stats.ordersByStatus[status];
                return (
                  <div key={status} className="flex items-center justify-between px-5 py-3">
                    <dt className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                      {status}
                    </dt>
                    <dd
                      className={`font-display text-lg font-extrabold tabular-nums ${
                        count > 0 ? 'text-ink' : 'text-concrete'
                      }`}
                    >
                      {count.toLocaleString('en-US')}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Card>
        </div>
      ) : null}
    </section>
  );
}
