import { Link } from 'react-router';

export function SiteFooter(): React.JSX.Element {
  return (
    <footer className="border-t border-border bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <Link to="/" className="font-display text-4xl font-black tracking-tight text-paper">
            KICKS<span className="text-orange">.</span>
          </Link>
          <nav className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs tracking-widest uppercase">
            <Link to="/shop" className="text-paper/70 transition-colors hover:text-orange">
              Shop
            </Link>
            <Link to="/about" className="text-paper/70 transition-colors hover:text-orange">
              About
            </Link>
            <Link to="/" className="text-paper/70 transition-colors hover:text-orange">
              Contact
            </Link>
          </nav>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-paper/15 pt-6 font-mono text-[11px] tracking-wide text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <span>KX &middot; Est. 2026 &middot; Ships worldwide</span>
          <span>&copy; {new Date().getFullYear()} Kicks. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
