# Admin

The admin area lets staff manage the store. It is **gated by the `admin` role on both the
server and the client** — the server enforces access, the client only decides what UI to
show.

> Role mechanics live in [`auth.md`](auth.md); admin API routes in [`api.md`](api.md). This
> doc covers what admins can do and where the admin UI lives.

## Capabilities

Admins can:

- **Manage products** — create, edit, delete, and **set stock per size variant**.
- **View and update all orders** — change [order status](payments.md), and **mark COD
  orders paid** after delivery.
- **See basic store stats** — a dashboard of high-level metrics.

## What admins never see

- **Customer passwords** — stored only as bcrypt hashes, never retrievable (see
  [`auth.md`](auth.md)).
- **Payment card data** — card details are handled by Stripe and never touch our servers
  (see [`payments.md`](payments.md)).

## Where it lives

- The admin UI lives under an **`/admin` route group** on the client.
- It hits **admin-only API routes** on the server.

## Authorization

- **All admin actions are authorized in server middleware.** The server checks the
  `admin` role on every admin route regardless of what the client sends.
- The **client role check only controls what UI is shown** — hiding admin menus, pages,
  and actions from non-admins. It is a UX convenience, never a security boundary; the
  server check is what actually protects the data.
