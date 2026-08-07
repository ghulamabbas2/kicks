# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Kicks is a MERN + TypeScript monorepo managed with **npm workspaces** (`shared`, `server`, `client`). It is a fresh scaffold — `server/src/index.ts` and `shared/src/index.ts` are placeholders (`export {}`), and the client renders a single placeholder page. Application code, routes, DB connection, and domain schemas are meant to be filled in.

## Commands (run from repo root)

```bash
npm install               # install all workspace deps
npm run build:shared      # REQUIRED before first dev/build — server & client import from @kicks/shared's dist/
npm run dev               # run server (:4000) and client (:5173) together
npm run dev:server        # Express API only (tsx watch)
npm run dev:client        # Vite dev server only
npm run build             # builds in order: shared → server → client
npm run lint              # eslint . across all workspaces (lint:fix to autofix)
npm run typecheck         # tsc --noEmit in every workspace
npm run format            # prettier --write . (format:check to verify)
```

There is no test runner configured yet.

Env setup: `cp server/.env.example server/.env` and `cp client/.env.example client/.env`. Requires Node >= 20 and a MongoDB instance.

## Architecture

**Three workspaces, with a build-order dependency:**

- `shared/` (`@kicks/shared`) — platform-agnostic types and Zod schemas imported by both server and client. It is consumed as a **compiled package**: server/client import from its `dist/` (via the package `exports` map), not its source. This means `@kicks/shared` must be built before the other workspaces will typecheck or run — hence `build:shared` runs first everywhere. When actively editing shared code, run its watch build (`npm run dev --workspace=shared`) so consumers pick up changes.
- `server/` (`@kicks/server`) — Express + Node API. Dev uses `tsx watch`; production runs the compiled `dist/index.js`.
- `client/` (`@kicks/client`) — React 18 + Vite 6 + Tailwind v4 + shadcn/ui.

**Client ↔ server wiring:** the Vite dev server proxies `/api` → `http://localhost:4000` (see `client/vite.config.ts`), so client code should call same-origin `/api/...` in dev rather than an absolute URL. The server reads `CLIENT_ORIGIN` (comma-separated) for CORS.

**TypeScript:** every workspace extends `tsconfig.base.json`, which is strict and enables `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, and `isolatedModules`. All packages are ESM (`"type": "module"`).

**shadcn/ui:** style `new-york`, base color `neutral`, CSS variables in `client/src/index.css`, Lucide icons. Add components from the `client/` directory: `npx shadcn@latest add <name>`. The `@` alias maps to `client/src` (configured in both `vite.config.ts` and tsconfig).

**Linting:** a single flat `eslint.config.js` at the root scopes rules per workspace — Node globals for `server/`, browser globals for `client/` (plus react-hooks / react-refresh), both for `shared/`. `eslint-config-prettier` is applied last.

## Live Docs (Context7)

Before writing code that uses an external library, framework, SDK, or API — Express, Mongoose, React, Stripe, Zod, Vite, Tailwind, shadcn/ui, and any others — pull current documentation through Context7 **first**. Do not rely on training data for API signatures, configuration options, or version-specific behavior; those change between releases and stale knowledge produces subtly wrong code.

- Start with `resolve-library-id` (unless an exact `/org/project` ID is already known), then `query-docs` scoped to the specific concept you're implementing.
- Consult Context7 even when you're confident you know the API — verify, don't assume.
- If Context7 has no entry for a library, **say so explicitly** before proceeding, then fall back to existing project code and other sources.

## Doc Convention

Whenever a new file is created in `/docs`, add it to the **Project Docs** section below with one line on what it covers and when to read it.

### Project Docs

- [`docs/architecture.md`](docs/architecture.md) — how the client, server, and shared layers fit together and the directory conventions for each. Read it before adding features or moving code, to place things in the right layer.
- [`docs/database.md`](docs/database.md) — MongoDB/Mongoose setup: connection caching, the core models (User, Product, Cart, Order), schema conventions, and customer-vs-admin access rules. Read it before working with models, queries, or data access.
- [`docs/ui.md`](docs/ui.md) — shadcn/ui + Tailwind conventions: where primitives live, how feature components compose them, storefront/admin layout patterns, and design tokens. Read it before building or restyling UI.
- [`docs/auth.md`](docs/auth.md) — JWT auth flow, bcrypt password hashing, the customer/admin roles, and server-vs-client role enforcement. Read it before touching login/signup, protected routes, or role checks.
- [`docs/api.md`](docs/api.md) — REST API conventions: `/api` versioning, resource naming, verb/status-code mapping, the uniform response shape, and public/customer/admin access tiers. Read it before adding or changing endpoints.
- [`docs/coding-standards.md`](docs/coding-standards.md) — TypeScript/Prettier/ESLint conventions: strict mode, import order, function style, async/await, error handling, and shared-type rules. Read it before writing or reviewing code.
- [`docs/errors-and-validation.md`](docs/errors-and-validation.md) — Zod validation at the route boundary with shared schemas, typed 400s for inline field errors, and the central Express error middleware. Read it before handling input or errors.
- [`docs/payments.md`](docs/payments.md) — Stripe and cash-on-delivery flows, server-side payment confirmation (verified webhooks / admin action), and the separate order-status and payment-status fields. Read it before working on checkout, orders, or payments.
- [`docs/admin.md`](docs/admin.md) — admin capabilities (products, orders, stats), what admins never see, the `/admin` route group, and server-enforced authorization. Read it before building admin features.
- [`docs/security.md`](docs/security.md) — security baseline: secret management, CORS, helmet headers, rate limiting, JWT/bcrypt, webhook verification, and output escaping. Read it before handling secrets, auth, or untrusted input.
- [`docs/git-conventions.md`](docs/git-conventions.md) — Conventional Commits, branch naming, and the branch-per-feature + PR-with-review workflow. Read it before committing, branching, or opening a PR.
- [`docs/testing.md`](docs/testing.md) — the two test layers: Jest/ts-jest unit tests (`*.test.ts`, next to the code) for pure functions, services, and Zod schemas; Playwright E2E specs (`*.spec.ts`, root config, CI, separate test DB) via the run-qa-suite skill. Read it before writing or running tests.
- [`docs/deployment.md`](docs/deployment.md) — Heroku deploy topology: one Express app serving the API + built client (Procfile/app.json), MongoDB Atlas with separate production/preview databases via `MONGODB_URI`, production deploying on merge to `main`, and per-PR Review Apps through a Heroku Pipeline. Read it before changing build, release, or hosting config.
