// Rate limiters for abuse-prone endpoints (see docs/security.md). Checkout is capped per
// client over a window to blunt order-spamming and card-testing. Returns the standard
// failure envelope on limit so the client renders it like any other error.
import rateLimit from 'express-rate-limit';

import { sendError } from './response.js';

/** Caps order placement per client IP. */
export const checkoutRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(res, 429, 'Too many checkout attempts. Please try again later.');
  },
});
