// Checkout orchestration. Placing an order POSTs the shipping address + payment method to
// the server, which reads the cart, re-checks stock, and (for Stripe) returns a
// PaymentIntent client secret. The client never sends cart contents or totals.
import { useCallback } from 'react';

import type { CreateOrderInput, CreateOrderResult } from '@kicks/shared';

import { api } from '@/lib/api';

export function useCheckout() {
  const placeOrder = useCallback(
    async (input: CreateOrderInput): Promise<CreateOrderResult> =>
      api.post<CreateOrderResult>('/orders', input),
    [],
  );

  return { placeOrder };
}
