# API

The Kicks backend is a **REST API** built with Express. It is **versioned under `/api`**,
and controllers stay thin — they parse the request, call a service for the actual logic,
and shape the response.

> Auth mechanics (JWT, roles, middleware) are covered in [`auth.md`](auth.md). This doc
> covers the API surface and conventions.

## Conventions

### Resources

Resources are **plural nouns**:

- `/api/products`
- `/api/orders`
- `/api/cart`

### Verbs

Standard HTTP verbs map to actions:

| Verb            | Action      | Example                    |
| --------------- | ----------- | -------------------------- |
| `GET`           | List / read | `GET /api/products`        |
| `POST`          | Create      | `POST /api/orders`         |
| `PUT` / `PATCH` | Update      | `PATCH /api/products/:id`  |
| `DELETE`        | Remove      | `DELETE /api/products/:id` |

### Status codes

Status codes are used correctly, e.g.:

- `200 OK` — successful read/update
- `201 Created` — resource created
- `400 Bad Request` — invalid input
- `401 Unauthorized` — missing/invalid token
- `403 Forbidden` — authenticated but not allowed (e.g. non-admin on an admin route)
- `404 Not Found` — resource doesn't exist
- `500 Internal Server Error` — unexpected failure

## Response shape

**Every** response follows one shape.

Success:

```json
{
  "success": true,
  "data": {}
}
```

Failure:

```json
{
  "success": false,
  "error": { "message": "Human-readable description of what went wrong" }
}
```

- `success` — a flag present on every response.
- `data` — present on success, carries the payload.
- `error` — present on failure, carries a `message`.

## Access levels

Routes fall into three tiers (enforced by auth middleware — see [`auth.md`](auth.md)):

| Tier         | Auth required              | Examples                                                                        |
| ------------ | -------------------------- | ------------------------------------------------------------------------------- |
| **Public**   | None                       | Product listing (`GET /api/products`), product detail (`GET /api/products/:id`) |
| **Customer** | Valid token                | Cart, checkout, own orders (`/api/cart`, `GET /api/orders`)                     |
| **Admin**    | Valid token + `admin` role | Create/update/delete products, manage all orders                                |

Customer routes only ever touch the signed-in user's own data; admin routes are gated by
role. Both checks happen on the server and are never trusted from the client.
