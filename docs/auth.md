# Auth

Authentication is **JWT-based**, following industry best practices. The server is the
single authority on identity and permissions; the client holds a token and reflects
state, but is never trusted for authorization decisions.

## Flow

1. **Login / signup** — the server verifies credentials (or creates the account) and
   issues a **signed JWT** containing the user's identity and role.
2. **Client stores the token** and sends it on **every request** (via the
   `Authorization: Bearer <token>` header).
3. **Auth middleware** on the server verifies the token's signature and expiry, then
   attaches the resolved user to the request (`req.user`) for downstream handlers.

## Passwords

- Hashed with **bcrypt** before storage.
- **Never stored in plain text** and never returned in API responses.
- Login compares the submitted password against the stored hash; the plain password is
  never persisted or logged.

## Roles

Two roles exist:

- **`customer`** — standard shopper.
- **`admin`** — elevated access to the admin area.

### Route protection

- **Customer routes** require a **valid token**. No token (or an invalid/expired one) is
  rejected.
- **Admin routes** require a valid token **and** the `admin` role. The role check runs in
  **server middleware** and is **never trusted from the client** — a customer's token can
  not reach admin routes regardless of what the client sends.

### Client-side role checks

The role is **also** checked on the client, but only to **hide admin UI** (menus, pages,
actions) from non-admins. This is a UX convenience, not a security boundary — every
admin action is still authorized on the server. The client check never replaces the
server check.

## Details TBD

- Token storage location on the client (e.g. memory vs. `localStorage` vs. cookie): TBD.
- Token expiry and any refresh-token strategy: TBD.
- JWT signing algorithm and secret/key management: TBD.
