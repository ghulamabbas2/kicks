// Builds the Express application: security headers, credentialed CORS locked to
// the client origin, body + cookie parsing, the /api routes, and the central
// error handler registered last (see docs/security.md, docs/api.md).
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

import { env } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { apiRouter } from './routes/index.js';
import { stripeWebhookRouter } from './routes/stripe-webhook.js';

export function createApp(): Express {
  const app = express();

  // Behind the Vite dev proxy / any reverse proxy, trust it for secure cookies + rate-limit IPs.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    }),
  );
  // The Stripe webhook needs the raw request body for signature verification, so it must be
  // mounted BEFORE the global JSON parser (see routes/stripe-webhook.ts, docs/payments.md).
  app.use('/api/webhooks/stripe', stripeWebhookRouter);

  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });

  app.use('/api', apiRouter);

  // Must be registered last.
  app.use(errorHandler);

  return app;
}
