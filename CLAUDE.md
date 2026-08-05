# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Kicks is a MERN + TypeScript monorepo managed with **npm workspaces** (`shared`, `server`, `client`). It is a fresh scaffold — `server/src/index.ts` and `shared/src/index.ts` are placeholders (`export {}`), and the client renders a single placeholder page. Application code, routes, DB connection, and domain schemas are meant to be filled in.

## Commands (run from repo root)

```bash
npm install               # install all workspace deps
npm run build:shared      # REQUIRED before first dev/build — server & client import from @kicks/shared's dist/
npm run dev               # run server (:5000) and client (:5173) together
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

**Client ↔ server wiring:** the Vite dev server proxies `/api` → `http://localhost:5000` (see `client/vite.config.ts`), so client code should call same-origin `/api/...` in dev rather than an absolute URL. The server reads `CLIENT_ORIGIN` (comma-separated) for CORS.

**TypeScript:** every workspace extends `tsconfig.base.json`, which is strict and enables `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, and `isolatedModules`. All packages are ESM (`"type": "module"`).

**shadcn/ui:** style `new-york`, base color `neutral`, CSS variables in `client/src/index.css`, Lucide icons. Add components from the `client/` directory: `npx shadcn@latest add <name>`. The `@` alias maps to `client/src` (configured in both `vite.config.ts` and tsconfig).

**Linting:** a single flat `eslint.config.js` at the root scopes rules per workspace — Node globals for `server/`, browser globals for `client/` (plus react-hooks / react-refresh), both for `shared/`. `eslint-config-prettier` is applied last.
