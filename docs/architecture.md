# Architecture

Kicks is a MERN application written in TypeScript. It is a single repository split
into a **client** (React + Vite) and a **server** (Express + Node), with a **shared**
layer of types consumed by both.

## High-level shape

```
┌──────────────┐        REST/HTTP        ┌──────────────┐        ┌──────────┐
│    Client    │  ───────────────────▶   │    Server    │ ─────▶ │ MongoDB  │
│ React + Vite │  ◀───────────────────   │ Express+Node │ ◀───── │          │
└──────────────┘         JSON            └──────────────┘        └──────────┘
        ▲                                        ▲
        └───────────────┐        ┌───────────────┘
                        │ shared │
                        │ types  │
                        └────────┘
```

- The **server** exposes a REST API and owns **all business logic**.
- The **client** is a single-page app (SPA). It talks to the API and **never touches
  the database directly**.
- **Shared types** live in `/shared` and are consumed by both sides, so the contract
  between client and server stays in sync.

## Server (`/server`)

The server is the single source of truth for business rules and data access. Code is
organized by responsibility:

| Directory              | Responsibility                                                        |
| ---------------------- | --------------------------------------------------------------------- |
| `/server/routes`       | Route definitions — map HTTP paths and methods to controllers.        |
| `/server/controllers`  | Request/response handling — parse input, call services, send results. |
| `/server/models`       | Database models and schemas.                                          |
| `/server/middleware`   | Cross-cutting request handling (auth, validation, error handling).    |
| `/server/services`     | Business logic — the work the app actually does.                      |

A typical request flows: **route → middleware → controller → service → model**, then
back out through the controller as a JSON response.

## Client (`/client`)

The client is a React + Vite SPA. It renders the UI and communicates with the server
over the REST API only. Code is organized by role:

| Directory                          | Responsibility                                          |
| ---------------------------------- | ------------------------------------------------------- |
| `/client/src/pages`                | Top-level pages / routed views.                         |
| `/client/src/features/[feature]`   | Feature components, grouped by feature.                 |
| `/client/src/components/ui`        | Reusable UI primitives.                                 |

## Shared (`/shared`)

Types shared between client and server live here and are imported by both. This keeps
the API contract consistent — a change to a shared type surfaces on both sides.

## Conventions

- **Files:** kebab-case (e.g. `product-list.tsx`, `order-service.ts`).
- **Components and types:** PascalCase (e.g. `ProductList`, `OrderSummary`).
