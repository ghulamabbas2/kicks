// Single configured Stripe client, built from the secret key in the typed env (never
// process.env directly, per docs/security.md). The API version is left to the library's
// pinned default. Reused across the order service and the webhook handler.
import Stripe from 'stripe';

import { env } from '../config/env.js';

export const stripe = new Stripe(env.stripeSecretKey);
