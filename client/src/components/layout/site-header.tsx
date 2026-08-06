import { Link, NavLink } from 'react-router';

import { UserMenu } from './user-menu';

export function SiteHeader(): React.JSX.Element {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          to="/"
          className="font-display text-2xl font-black tracking-tight text-ink"
          aria-label="Kicks — home"
        >
          KICKS<span className="text-orange">.</span>
        </Link>
        <nav className="flex items-center gap-6 font-mono text-xs tracking-widest uppercase">
          <NavLink
            to="/shop"
            className={({ isActive }) =>
              isActive ? 'text-ink' : 'text-concrete transition-colors hover:text-ink'
            }
          >
            Shop
          </NavLink>
          <NavLink
            to="/shop"
            className="rounded-none bg-ink px-3 py-1.5 text-paper transition-colors hover:bg-orange"
          >
            New drop
          </NavLink>
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
