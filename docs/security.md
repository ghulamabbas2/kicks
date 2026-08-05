# Security

Baseline security practices for Kicks. Related mechanics live in [`auth.md`](auth.md)
(JWT, bcrypt) and [`payments.md`](payments.md) (Stripe webhooks); this doc is the
consolidated checklist.

## Secrets

- Secrets live in **environment variables**, **never in code or the repo**.
- `.env` files are **gitignored**; **`.env.example`** is checked in as a template
  documenting the required keys (with no real values).
- Setup: `cp server/.env.example server/.env` and `cp client/.env.example client/.env`.

## Transport & headers

- **CORS is restricted to the known client origin** — the server reads `CLIENT_ORIGIN`
  (comma-separated) and rejects other origins, rather than allowing `*`.
- **Security headers are set with [helmet](https://helmetjs.github.io/)** on the Express
  app.

## Authentication

- **Passwords are hashed with bcrypt** — never stored or logged in plain text (see
  [`auth.md`](auth.md)).
- **JWT secrets are strong** (long, random) and **rotated on compromise**.

## Abuse prevention

- **Rate limit auth routes and checkout** to stop brute-force and abuse. Login, signup,
  and checkout endpoints cap requests per client over a window.

## Payments

- **Stripe webhook signatures are verified before trusting any webhook payload** — an
  event that fails signature verification is rejected and never acted on (see
  [`payments.md`](payments.md)).

## Output safety

- **User-generated content is escaped on render** to prevent XSS. Never inject raw
  user-supplied HTML into the page.

## Quick checklist

- [ ] Secrets in env vars only; `.env` gitignored, `.env.example` checked in
- [ ] CORS locked to the known client origin
- [ ] Passwords bcrypt-hashed
- [ ] Auth routes and checkout rate-limited
- [ ] helmet security headers enabled
- [ ] JWT secret strong; rotated on compromise
- [ ] Stripe webhook signatures verified
- [ ] User-generated content escaped on render
