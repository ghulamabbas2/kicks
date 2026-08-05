# Errors & Validation

Input validation and error handling are centralized so behavior is consistent across the
API and the client renders errors the same way everywhere.

> The uniform response shape (`success` / `data` / `error`) is defined in
> [`api.md`](api.md); this doc covers how validation and unexpected errors produce it.

## Validation

- **All request input is validated with Zod at the route boundary**, before it reaches a
  controller. A controller can assume its input is already valid and typed.
- **Schemas are shared** — they live in `/shared` (`@kicks/shared`) so the **client and
  server validate against the same rules**. The client can validate a form before
  submitting, and the server re-validates the same schema as the authority.

```ts
// /shared — defined once, imported by both sides
export const CreateOrderSchema = z.object({ /* … */ });
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
```

### Validation failures

- A failed validation returns **`400 Bad Request`**.
- The error is **typed and field-aware**, so the client can render messages **inline next
  to the offending fields** rather than as a single opaque banner.
- It follows the standard failure envelope; the `error` carries enough structure (per
  field) for inline display.

## Unexpected errors

- A **single Express error-handling middleware** (registered last) catches everything not
  already handled.
- On the server it **logs full context** — the real error, stack trace, and relevant
  request info — for debugging.
- To the client it returns a **safe, generic message** (typically `500`) with no internal
  detail.

## Hard rule

**Never expose raw error messages or stack traces to the client.** Internal details stay
in server logs; the client only ever sees either a typed validation error (for `400`s) or
a safe generic message (for unexpected failures).
