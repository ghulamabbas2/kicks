import { ShoppingBag } from 'lucide-react';
import { Link, NavLink } from 'react-router';

import { useCart } from '@/features/cart/use-cart';
import { cn } from '@/lib/utils';

import { UserMenu } from './user-menu';

function CartLink(): React.JSX.Element {
  const { cart } = useCart();
  const { itemCount } = cart;

  return (
    <NavLink
      to="/cart"
      aria-label={itemCount > 0 ? `Bag, ${itemCount} items` : 'Bag'}
      className={({ isActive }) =>
        cn('relative transition-colors', isActive ? 'text-ink' : 'text-concrete hover:text-ink')
      }
    >
      <ShoppingBag className="size-5" aria-hidden="true" />
      {itemCount > 0 && (
        <span className="absolute -top-2 -right-2 grid min-w-4 place-items-center rounded-full bg-orange px-1 text-[10px] leading-4 font-bold text-paper">
          {itemCount}
        </span>
      )}
    </NavLink>
  );
}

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
          <CartLink />
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
