// Access the cart context. Throws if used outside <CartProvider>.
import { useContext } from 'react';

import { CartContext } from './cart-context';

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
