// Header account control. Logged out: a "Log in" link. Logged in: an initials
// badge that opens a dropdown showing the account and a Log out action.
import { useState } from 'react';
import { LayoutDashboard, LogOut, Package } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/features/auth/use-auth';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0] ?? '');
  return (letters.join('') || name.slice(0, 2)).toUpperCase();
}

export function UserMenu(): React.JSX.Element {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  // Avoid flashing "Log in" before the session check resolves.
  if (loading) {
    return <span className="size-9 rounded-none bg-secondary/60" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <Link
        to="/login"
        className="font-mono text-xs tracking-widest text-concrete uppercase transition-colors hover:text-ink"
      >
        Log in
      </Link>
    );
  }

  async function handleLogout(): Promise<void> {
    setSigningOut(true);
    try {
      await logout();
      navigate('/', { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 font-mono text-xs tracking-widest uppercase outline-none focus-visible:ring-2 focus-visible:ring-orange"
        aria-label={`Account menu for ${user.name}`}
      >
        <span className="flex size-9 items-center justify-center bg-ink text-[11px] font-bold text-paper">
          {initials(user.name)}
        </span>
        <span className="hidden text-ink sm:inline">{user.name.split(/\s+/)[0]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-none border-ink/15">
        <DropdownMenuLabel className="font-mono text-[11px] tracking-widest text-concrete uppercase">
          Signed in as
          <span className="mt-0.5 block truncate text-sm normal-case text-ink">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-ink/10" />
        <DropdownMenuItem asChild className="rounded-none font-mono text-xs tracking-wide">
          <Link to="/orders">
            <Package aria-hidden="true" />
            My orders
          </Link>
        </DropdownMenuItem>
        {user.role === 'admin' && (
          <DropdownMenuItem asChild className="rounded-none font-mono text-xs tracking-wide">
            <Link to="/admin/dashboard">
              <LayoutDashboard aria-hidden="true" />
              Admin
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator className="bg-ink/10" />
        <DropdownMenuItem
          disabled={signingOut}
          onSelect={(event) => {
            event.preventDefault();
            void handleLogout();
          }}
          className="rounded-none font-mono text-xs tracking-wide"
        >
          <LogOut aria-hidden="true" />
          {signingOut ? 'Logging out…' : 'Log out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
