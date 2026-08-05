# Kicks

A MERN + TypeScript monorepo managed with npm workspaces.

## Structure

```
.
├── client/   # React + Vite + Tailwind v4 + shadcn/ui (browser)
├── server/   # Express + Node (API)
├── shared/   # Types & Zod schemas shared across client and server (@kicks/shared)
├── eslint.config.js    # Flat ESLint config for all workspaces
├── .prettierrc.json    # Prettier config
└── tsconfig.base.json  # Base TypeScript config extended by each workspace
```

## Prerequisites

- Node.js >= 20
- A MongoDB instance (local or hosted)

## Getting started

```bash
# 1. Install all workspace dependencies
npm install

# 2. Create env files from the examples
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Build shared types (server & client depend on them)
npm run build:shared

# 4. Run both apps (client on :5173, server on :5000)
npm run dev
```

## Scripts (run from the repo root)

| Script               | Description                       |
| -------------------- | --------------------------------- |
| `npm run dev`        | Run server and client together    |
| `npm run dev:server` | Run the Express API only          |
| `npm run dev:client` | Run the Vite dev server only      |
| `npm run build`      | Build shared, server, then client |
| `npm run lint`       | Lint all workspaces               |
| `npm run format`     | Format the repo with Prettier     |
| `npm run typecheck`  | Type-check every workspace        |

## Adding shadcn/ui components

Run from the `client/` directory:

```bash
npx shadcn@latest add button
```
