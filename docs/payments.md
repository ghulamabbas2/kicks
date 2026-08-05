# Payments

Kicks supports **two payment methods**: **Stripe** and **cash on delivery (COD)**. In both
cases the server is the authority on whether an order is actually paid — the client is
never trusted to mark payment.

## Payment status vs. order status

**Payment status and order status are separate fields.** An order tracks its fulfillment
lifecycle independently of how/whether it has been paid.

### Order status

Order status flows through a fixed set of states:

```
pending → paid → processing → shipped → delivered
                       └──────────────→ cancelled
```

- `pending`
- `paid`
- `processing`
- `shipped`
- `delivered`
- `cancelled`

### Payment status

Tracks whether money has been collected (e.g. `pending` → `paid`), independent of the
order's fulfillment state. This separation lets a COD order be `pending` on payment while
already moving through fulfillment.

## Stripe

1. The **server creates a payment intent** and returns its client secret.
2. The **client confirms it with Stripe Elements**.
3. The order is **only marked paid after Stripe confirms via webhook** — **never from the
   client alone**. A client-side "success" is a UI hint, not the source of truth.

### Webhook verification

- **Stripe webhook signatures are always verified** using the signing secret before the
  event is acted on. Unverified or improperly signed events are rejected.
- Payment status transitions to `paid` only in response to a verified Stripe event.

## Cash on delivery (COD)

- The order is **placed immediately** with a **`pending` payment status**.
- It is **marked paid by an admin after delivery** — the admin confirms payment once cash
  is collected.

## Rule of thumb

Payment is confirmed server-side only: by a **verified Stripe webhook** for Stripe, or by
an **admin action** for COD. The client never sets payment status directly.
