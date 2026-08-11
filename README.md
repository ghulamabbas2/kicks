<div align="center">

# 👟 Kicks

**A full-stack sneaker storefront built as a MERN + TypeScript monorepo.**

Browse a product catalog, add to cart, check out with Stripe or cash on delivery,
track orders, and manage the store from an admin dashboard.

[![CI](https://github.com/ghulamabbas2/kicks/actions/workflows/ci.yml/badge.svg)](https://github.com/ghulamabbas2/kicks/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-22.x-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Status](https://img.shields.io/badge/status-private-lightgrey)

</div>

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Development workflow](#development-workflow)
- [Scripts](#scripts)
- [API overview](#api-overview)
- [Testing & QA](#testing--qa)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**Kicks** is an e-commerce application for a sneaker brand. It is organized as an
**npm workspaces monorepo** with three packages that share a single TypeScript
configuration and a common set of Zod-validated types:

| Workspace | Package | Role |
| --------- | ------- | ---- |
| `client/` | `@kicks/client` | React 18 + Vite 6 storefront and admin UI |
| `server/` | `@kicks/server` | Express + MongoDB REST API |
| `shared/` | `@kicks/shared` | Types and Zod schemas used by both sides |

The same Express server serves both the REST API and the compiled React bundle in
production, so the whole app runs as **one process on one origin**.

---

## Features

### Storefront (customers)
- 🏠 Landing page with hero, category strip, and featured products
- 🛍️ Shop catalog with filtering and product detail pages (size selection, gallery)
- 🛒 Cart with quantity management, persisted per user
- 💳 Checkout via **Stripe** (card) or **cash on delivery**
- 📦 Order history and per-order detail with live status tracking
- 🔐 Email/password auth with JWT stored in an httpOnly cookie
- ℹ️ About page

### Admin dashboard (`/admin`)
- 📊 Read-only store stats (revenue, orders, product counts)
- 👟 Product management (create / edit, with **Cloudinary** image uploads)
- 🧾 Order management — view all orders and advance order/payment status
- 🛡️ Server-enforced role checks — admin routes are protected on both client and API

### Platform
- ✅ Strict TypeScript everywhere (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`)
- 🔒 Security baseline: `helmet`, CORS allow-list, rate limiting, bcrypt, verified Stripe webhooks
- 🧪 Jest unit tests + Playwright E2E suite, gated in CI
- 🚀 Continuous deployment to Heroku with per-PR Review Apps

---

## Tech stack

**Frontend**
- [React 18](https://react.dev/) + [Vite 6](https://vitejs.dev/)
- [React Router 7](https://reactrouter.com/)
- [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Radix UI, Lucide icons)
- [Stripe.js](https://stripe.com/docs/js) + `@stripe/react-stripe-js`
- [Sonner](https://sonner.emilkowal.ski/) for toasts

**Backend**
- [Node 22](https://nodejs.org/) + [Express 4](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/) via [Mongoose 9](https://mongoosejs.com/)
- [JWT](https://github.com/auth0/node-jsonwebtoken) auth + [bcrypt](https://github.com/kelektiv/node.bcrypt.js) hashing
- [Stripe](https://stripe.com/) payments + webhooks
- [Cloudinary](https://cloudinary.com/) image uploads (via `multer`)
- [helmet](https://helmetjs.github.io/), `cors`, `express-rate-limit`

**Shared / tooling**
- [TypeScript 5.7](https://www.typescriptlang.org/) (strict) · [Zod](https://zod.dev/) schemas
- [ESLint 9](https://eslint.org/) (flat config) · [Prettier](https://prettier.io/)
- [Jest](https://jestjs.io/) (ts-jest) · [Playwright](https://playwright.dev/)
- [GitHub Actions](https://github.com/features/actions) CI · [Heroku](https://www.heroku.com/) hosting · MongoDB Atlas

---

## Architecture

```
                       ┌─────────────────────────────────────────┐
                       │            @kicks/shared                 │
                       │   Zod schemas + inferred TS types        │
                       │   (compiled to dist/, imported by both)  │
                       └───────────────┬─────────────────────────┘
                                       │
             ┌─────────────────────────┼──────────────────────────┐
             ▼                                                     ▼
   ┌───────────────────┐                              ┌──────────────────────┐
   │   @kicks/client   │   dev: Vite proxy /api  →    │   @kicks/server      │
   │   React + Vite    │ ───────────────────────────► │   Express + Mongoose │
   │   :5173           │   prod: same-origin /api     │   :4000              │
   └───────────────────┘                              └───────────┬──────────┘
                                                                  │
                                              ┌───────────────────┼───────────────┐
                                              ▼                   ▼               ▼
                                        MongoDB Atlas         Stripe         Cloudinary
```

**Key points**

- `@kicks/shared` is consumed as a **compiled package** — server and client import from
  its `dist/`, so it **must be built first** (`npm run build:shared`). Its watch build
  (`npm run dev --workspace=shared`) keeps consumers in sync while editing.
- In **dev**, the Vite server proxies `/api` → `http://localhost:4000`, so client code
  calls same-origin `/api/...`.
- In **production**, the Express server serves `client/dist` as static assets and falls
  back to `index.html` for SPA routes — one origin, no CORS on the app itself.

See [`docs/architecture.md`](docs/architecture.md) for the full breakdown.

---

## Project structure

```
kicks/
├── client/                 # @kicks/client — React + Vite + Tailwind + shadcn/ui
│   └── src/
│       ├── pages/          # Route-level pages (home, shop, cart, checkout, admin…)
│       ├── features/       # Feature modules (auth, cart, catalog, checkout, admin…)
│       ├── components/     # ui/ (shadcn primitives) + layout/ + auth/
│       └── lib/            # api client, formatters, utils
├── server/                 # @kicks/server — Express API
│   └── src/
│       ├── routes/         # Route definitions, mounted under /api
│       ├── controllers/    # Request handlers
│       ├── services/       # Business logic
│       ├── models/         # Mongoose models (User, Product, Cart, Order)
│       ├── middleware/     # auth, admin, validation, upload, error handler
│       ├── lib/            # http-error, response shape, tokens, rate-limit
│       ├── config/         # env parsing + DB connection
│       └── scripts/        # seed-products
├── shared/                 # @kicks/shared — Zod schemas + types
│   └── src/                # auth, product, cart, order, admin-stats
├── e2e/                    # Playwright E2E specs
├── docs/                   # Project documentation (see below)
├── .github/workflows/      # CI + review-app automation
├── app.json                # Heroku app definition (buildpack, config vars, review env)
├── Procfile                # web: node server/dist/index.js
└── tsconfig.base.json      # Strict base config extended by every workspace
```

---

## Getting started

### Prerequisites

- **Node.js 22.x** and **npm 10.x** (pinned in `engines`)
- A **MongoDB** instance — local or [MongoDB Atlas](https://www.mongodb.com/atlas)
- (Optional for full checkout) **Stripe** test keys and a **Cloudinary** account

### Setup

```bash
# 1. Clone
git clone https://github.com/ghulamabbas2/kicks.git
cd kicks

# 2. Install all workspace dependencies
npm install

# 3. Create env files from the examples
cp server/.env.example server/.env
cp client/.env.example client/.env
#    → fill in MONGODB_URI, JWT_SECRET, Stripe, and Cloudinary values

# 4. Build shared types (server & client depend on its dist/)
npm run build:shared

# 5. (Optional) seed the catalog with sample products
npm run seed:products --workspace=server

# 6. Run both apps — client on :5173, server on :4000
npm run dev
```

Open **http://localhost:5173**.

---

## Environment variables

Copy the example files and fill in real values. **Never commit `.env` files.**

### Server (`server/.env`)

| Variable | Required | Description |
| -------- | :------: | ----------- |
| `NODE_ENV` | — | `development` locally, `production` on Heroku |
| `PORT` | — | API port (default `4000`) |
| `CLIENT_ORIGIN` | — | Comma-separated allowed CORS origins (dev: `http://localhost:5173`) |
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Secret used to sign auth JWTs (long & random) |
| `JWT_EXPIRES_IN` | — | Token lifetime, e.g. `7d` |
| `AUTH_COOKIE_NAME` | — | Name of the httpOnly auth cookie (default `token`) |
| `STRIPE_SECRET_KEY` | ✅ | Stripe secret key (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | ✅ | Stripe webhook signing secret (`whsec_...`) |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |

> For local Stripe webhooks, run:
> `stripe listen --forward-to localhost:4000/api/webhooks/stripe`
> and paste the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`.

### Client (`client/.env`)

Only `VITE_`-prefixed vars are exposed to the browser.

| Variable | Description |
| -------- | ----------- |
| `VITE_API_URL` | API base URL (dev: `http://localhost:4000`) |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_test_...`), safe to expose |

---

## Development workflow

- **Editing shared types?** Run the shared watch build so consumers pick up changes:
  ```bash
  npm run dev --workspace=shared
  ```
- **Adding shadcn/ui components** — run from the `client/` directory:
  ```bash
  cd client && npx shadcn@latest add button
  ```
- **Import alias:** `@` → `client/src` (configured in both `vite.config.ts` and tsconfig).
- Before pushing, run the same checks CI runs: `npm run build && npm run lint && npm run typecheck && npm test`.

Branching and commit conventions (Conventional Commits, branch-per-feature + PR review)
are documented in [`docs/git-conventions.md`](docs/git-conventions.md).

---

## Scripts

Run from the repo root unless noted.

| Script | Description |
| ------ | ----------- |
| `npm run dev` | Run server (:4000) and client (:5173) together |
| `npm run dev:server` | Express API only (`tsx watch`) |
| `npm run dev:client` | Vite dev server only |
| `npm run build` | Build in order: shared → server → client |
| `npm run build:shared` | Build `@kicks/shared` (required before first dev/build) |
| `npm run lint` / `lint:fix` | ESLint across all workspaces |
| `npm run typecheck` | `tsc --noEmit` in every workspace |
| `npm run format` / `format:check` | Prettier write / verify |
| `npm test` | Jest unit tests |
| `npm run test:e2e` | Playwright E2E suite |
| `npm run seed:products --workspace=server` | Seed sample products |

---

## API overview

All endpoints live under **`/api`** and return a uniform response shape. Access tiers are
**public**, **customer** (authenticated), and **admin** (role-enforced). See
[`docs/api.md`](docs/api.md) for the full contract.

| Router | Base path | Access | Purpose |
| ------ | --------- | ------ | ------- |
| `auth` | `/api/auth` | public / customer | Signup, login, logout, current user |
| `products` | `/api/products` | public (read) · admin (write) | Catalog + product management |
| `cart` | `/api/cart` | customer | View and mutate the user's cart |
| `orders` | `/api/orders` | customer · admin | Place, view, and manage orders |
| `admin/stats` | `/api/admin/stats` | admin | Store statistics for the dashboard |
| Stripe webhook | `/api/webhooks/stripe` | Stripe (signed) | Verified payment confirmation |

Input is validated at the route boundary with **shared Zod schemas**; validation errors
return typed 400s with inline field errors ([`docs/errors-and-validation.md`](docs/errors-and-validation.md)).

---

## Testing & QA

Two test layers (see [`docs/testing.md`](docs/testing.md)):

- **Unit — Jest + ts-jest.** `*.test.ts` files live next to the code (pure functions,
  services, Zod schemas). Run with `npm test`.
- **E2E — Playwright.** Specs in `e2e/` run against a separate test database.
  Run with `npm run test:e2e`.

**CI** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs on every push to
`main` and every PR: **build → lint → typecheck → test**. A red build never ships.

---

## Deployment

Kicks deploys to **Heroku** as a **single app** — Express serves the API and the built
client bundle — with data on **MongoDB Atlas**. See [`docs/deployment.md`](docs/deployment.md).

**How a build becomes a running app**

1. Heroku runs `npm ci` at the root (all workspaces, incl. dev deps).
2. `heroku-postbuild` runs `npm run build`: **shared → server → client**
   (`vite build` → `client/dist`). Test files are excluded from compiled output.
3. Heroku prunes dev dependencies (`NPM_CONFIG_PRODUCTION=false` keeps them available
   *during* the build).
4. The `Procfile` starts Express (`node server/dist/index.js`). In production it serves
   `client/dist` and falls back to `index.html` for SPA routes, alongside `/api`.

**Pipeline**

- **Production** — long-lived Eco dyno; **deploys on merge to `main`**; CI must be green.
- **Review Apps** — every PR gets an **isolated preview** with its own URL and a
  throwaway Atlas database, provisioned from `app.json` and **auto-destroyed** on
  merge/close.

> **Build-time vs. runtime vars:** `VITE_`-prefixed vars are inlined **at build time**
> (changing one requires a redeploy). Server vars are read at **runtime** (a restart
> suffices).

---

## Documentation

In-depth docs live in [`docs/`](docs):

| Doc | Read it before… |
| --- | --------------- |
| [`architecture.md`](docs/architecture.md) | Adding features or moving code between layers |
| [`database.md`](docs/database.md) | Working with models, queries, or data access |
| [`ui.md`](docs/ui.md) | Building or restyling UI |
| [`auth.md`](docs/auth.md) | Touching login/signup, protected routes, or roles |
| [`api.md`](docs/api.md) | Adding or changing endpoints |
| [`coding-standards.md`](docs/coding-standards.md) | Writing or reviewing code |
| [`errors-and-validation.md`](docs/errors-and-validation.md) | Handling input or errors |
| [`payments.md`](docs/payments.md) | Working on checkout, orders, or payments |
| [`admin.md`](docs/admin.md) | Building admin features |
| [`security.md`](docs/security.md) | Handling secrets, auth, or untrusted input |
| [`git-conventions.md`](docs/git-conventions.md) | Committing, branching, or opening a PR |
| [`testing.md`](docs/testing.md) | Writing or running tests |
| [`deployment.md`](docs/deployment.md) | Changing build, release, or hosting config |

---

## Contributing

1. Create a feature branch off `main` (`feat/…`, `fix/…`, etc.).
2. Make your changes following [`docs/coding-standards.md`](docs/coding-standards.md).
3. Ensure `build`, `lint`, `typecheck`, and `test` all pass locally.
4. Open a PR — CI runs and a Review App is provisioned automatically.
5. Merge to `main` ships to production.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).

---

## License

This is a private project — no license has been assigned. All rights reserved.
Add a `LICENSE` file and update this section if the project is open-sourced.

<div align="center">
<sub>Built with the MERN stack + TypeScript.</sub>
</div>
