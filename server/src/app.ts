// Builds the Express application: security headers, credentialed CORS locked to
// the client origin, body + cookie parsing, the /api routes, and — in production —
// the built React client served from the same origin (see docs/security.md,
// docs/api.md, docs/deployment.md). The central error handler is registered last.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

import { env } from './config/env.js';
import { HttpError } from './lib/http-error.js';
import { errorHandler } from './middleware/error-handler.js';
import { apiRouter } from './routes/index.js';
import { stripeWebhookRouter } from './routes/stripe-webhook.js';

// Compiled to server/dist/app.js, so the built client lives at ../../client/dist.
const clientDistPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../client/dist',
);

export function createApp(): Express {
  const app = express();

  // Behind the Vite dev proxy / Heroku's router, trust it for secure cookies + rate-limit IPs.
  app.set('trust proxy', 1);

  // In production the client HTML is served from this same origin, so its CSP must
  // allow Stripe.js (Elements + redirect) and Cloudinary-hosted product images.
  // Vite emits hashed external scripts, so 'self' covers the app's own bundle.
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'script-src': ["'self'", 'https://js.stripe.com'],
          'frame-src': ["'self'", 'https://js.stripe.com', 'https://hooks.stripe.com'],
          'connect-src': ["'self'", 'https://api.stripe.com'],
          'img-src': [
            "'self'",
            'data:',
            'https://res.cloudinary.com',
            // Seeded/demo catalog images are hosted on Unsplash.
            'https://images.unsplash.com',
          ],
          // Only force HTTPS upgrades in production; leaving it on breaks plain-http local dev.
          'upgrade-insecure-requests': env.isProduction ? [] : null,
        },
      },
    }),
  );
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

  // Any unmatched /api/* path is a JSON 404 in the uniform envelope — never the SPA fallback.
  app.use('/api', (_req, _res, next) => {
    next(new HttpError(404, 'Not found'));
  });

  // In production, serve the built client and let the SPA handle client-side routes.
  // In dev the client is served by Vite, so this block is skipped.
  if (env.isProduction) {
    app.use(express.static(clientDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  // Must be registered last.
  app.use(errorHandler);

  return app;
}
