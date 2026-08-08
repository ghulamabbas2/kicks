// Admin shell: a labelled control bar over the admin views, sharing the storefront's
// spec-sheet vocabulary (mono micro-labels, zero radius). Sits inside RootLayout so the
// site header/footer and toaster stay in place.
import { NavLink, Outlet } from 'react-router';

import { cn } from '@/lib/utils';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
];

export function AdminLayout(): React.JSX.Element {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-border pb-5">
        <span className="font-mono text-[11px] tracking-widest text-orange uppercase">
          Admin console
        </span>
        <nav className="flex gap-5 font-mono text-[11px] tracking-widest uppercase">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn('transition-colors', isActive ? 'text-ink' : 'text-concrete hover:text-ink')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}
