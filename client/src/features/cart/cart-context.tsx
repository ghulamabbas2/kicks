// Client-side cart state. The cart lives on the server (scoped to the auth cookie), so
// this provider mirrors AuthProvider: it loads the cart via GET /api/cart whenever the
// signed-in user changes, and every action replaces local state with the fresh PublicCart
// the server returns — so the live total falls out for free. Guests hold an empty cart.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import type { PublicCart } from '@kicks/shared';

import { useAuth } from '@/features/auth/use-auth';
import { ApiError, api } from '@/lib/api';

const EMPTY_CART: PublicCart = { items: [], total: 0, itemCount: 0 };

interface CartContextValue {
  cart: PublicCart;
  /** True while the initial cart load for the current user is in flight. */
  loading: boolean;
  addItem: (productId: string, size: number, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, size: number, quantity: number) => Promise<void>;
  removeItem: (productId: string, size: number) => Promise<void>;
  /** Re-fetches the cart from the server — used after checkout clears it. */
  refresh: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext<CartContextValue | null>(null);

/** A US size may be fractional (e.g. 9.5); encode it for use as a path segment. */
function sizeSegment(size: number): string {
  return encodeURIComponent(String(size));
}

export function CartProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { user } = useAuth();
  const [cart, setCart] = useState<PublicCart>(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }

    let active = true;
    setLoading(true);
    async function load(): Promise<void> {
      try {
        const next = await api.get<PublicCart>('/cart');
        if (active) setCart(next);
      } catch (error) {
        // An auth blip reads as an empty cart; log anything unexpected.
        if (active && !(error instanceof ApiError)) {
          console.error('[cart] failed to load cart', error);
        }
        if (active) setCart(EMPTY_CART);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const addItem = useCallback(
    async (productId: string, size: number, quantity = 1): Promise<void> => {
      const next = await api.post<PublicCart>('/cart/items', { productId, size, quantity });
      setCart(next);
    },
    [],
  );

  const updateQuantity = useCallback(
    async (productId: string, size: number, quantity: number): Promise<void> => {
      const next = await api.patch<PublicCart>(`/cart/items/${productId}/${sizeSegment(size)}`, {
        quantity,
      });
      setCart(next);
    },
    [],
  );

  const removeItem = useCallback(async (productId: string, size: number): Promise<void> => {
    const next = await api.del<PublicCart>(`/cart/items/${productId}/${sizeSegment(size)}`);
    setCart(next);
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    const next = await api.get<PublicCart>('/cart');
    setCart(next);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({ cart, loading, addItem, updateQuantity, removeItem, refresh }),
    [cart, loading, addItem, updateQuantity, removeItem, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
