import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/use-auth';
import { CartLine } from '@/features/cart/cart-line';
import { useCart } from '@/features/cart/use-cart';
import { formatPrice } from '@/lib/format';

function EmptyState({
  title,
  body,
  cta,
}: {
  title: string;
  body: string;
  cta: { to: string; label: string };
}): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-20 text-center">
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
      <p className="max-w-sm text-pretty text-sm text-concrete">{body}</p>
      <Button asChild variant="outline" className="font-mono text-xs">
        <Link to={cta.to}>{cta.label}</Link>
      </Button>
    </div>
  );
}

export function CartPage(): React.JSX.Element {
  const { user, loading: authLoading } = useAuth();
  const { cart, loading } = useCart();
  const navigate = useNavigate();

  const isEmpty = cart.items.length === 0;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <header className="mb-8 flex items-baseline justify-between border-b border-border pb-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Your bag
        </h1>
        {user && !isEmpty && (
          <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">
            {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </header>

      {authLoading || (user && loading) ? (
        <p className="py-20 text-center font-mono text-sm text-concrete">Loading your bag…</p>
      ) : !user ? (
        <EmptyState
          title="Sign in to see your bag"
          body="Your saved pairs live with your account. Sign in to pick up where you left off."
          cta={{ to: '/login', label: 'Sign in' }}
        />
      ) : isEmpty ? (
        <EmptyState
          title="Your bag is empty"
          body="No pairs yet. Find something worth lacing up."
          cta={{ to: '/shop', label: 'Start shopping' }}
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div className="divide-y divide-border">
            {cart.items.map((item) => (
              <CartLine key={`${item.productId}-${item.size}`} item={item} />
            ))}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="border border-border p-6">
              <h2 className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                Summary
              </h2>
              <dl className="mt-4 space-y-2 font-mono text-sm">
                <div className="flex justify-between text-ink">
                  <dt className="text-concrete">Subtotal</dt>
                  <dd>{formatPrice(cart.total)}</dd>
                </div>
                <div className="flex justify-between text-concrete">
                  <dt>Shipping</dt>
                  <dd>Calculated at checkout</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
                <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">
                  Total
                </span>
                <span className="font-display text-2xl font-extrabold text-ink">
                  {formatPrice(cart.total)}
                </span>
              </div>
              <Button
                size="lg"
                className="mt-6 w-full font-mono text-xs tracking-widest uppercase"
                onClick={() => navigate('/checkout')}
              >
                Checkout
              </Button>
              <Button
                asChild
                variant="ghost"
                className="mt-2 w-full font-mono text-[11px] tracking-widest text-concrete uppercase"
              >
                <Link to="/shop">Continue shopping</Link>
              </Button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
