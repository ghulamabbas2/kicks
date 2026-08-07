// Stripe webhook endpoint (POST /api/webhooks/stripe). This is how a Stripe payment is
// confirmed server-side (see docs/payments.md): only a signature-verified
// `payment_intent.succeeded` event marks the order paid — never the client.
//
// Signature verification needs the EXACT raw request body, so this router applies
// `express.raw` and MUST be mounted before the global `express.json()` (see app.ts). It is
// unauthenticated (Stripe calls it); trust comes entirely from the verified signature.
import express, { Router, type Request, type Response } from 'express';
import type Stripe from 'stripe';

import { env } from '../config/env.js';
import { asyncHandler } from '../lib/async-handler.js';
import { stripe } from '../lib/stripe.js';
import { markOrderPaidByPaymentIntent } from '../services/order-service.js';

export const stripeWebhookRouter = Router();

stripeWebhookRouter.post(
  '/',
  express.raw({ type: 'application/json' }),
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const signature = req.headers['stripe-signature'];
    if (!signature) {
      res.status(400).json({ success: false, error: { message: 'Missing Stripe signature' } });
      return;
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body as Buffer,
        signature,
        env.stripeWebhookSecret,
      );
    } catch {
      // Bad/tampered signature — never act on it (see docs/security.md).
      res.status(400).json({ success: false, error: { message: 'Invalid signature' } });
      return;
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      await markOrderPaidByPaymentIntent(paymentIntent.id);
    }

    res.json({ received: true });
  }),
);
