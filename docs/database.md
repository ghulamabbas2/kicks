# Database

Kicks stores its data in **MongoDB**, accessed through **Mongoose**. Mongoose owns the
schema definitions, validation, and connection pooling — the app never talks to the
driver directly.

## Connection

A **single cached connection** is created once and reused across the whole app. On the
first call the connection is opened and stored; every later call returns the cached
connection instead of opening a new one. This keeps the connection pool shared and
avoids exhausting MongoDB with duplicate connections (which matters especially under
hot-reload in dev and in serverless-style environments).

## Models

The core models are:

| Model     | Purpose                                                                       |
| --------- | ----------------------------------------------------------------------------- |
| `User`    | An account. Has a `role` of either `customer` or `admin`.                     |
| `Product` | A catalog item. Holds **variants**, each carrying its own `size` and `stock`. |
| `Cart`    | A customer's in-progress selection of products.                               |
| `Order`   | A placed order, linked to the user who owns it and carrying a `status`.       |

## Schema conventions

Every schema follows the same rules:

- **Strict mode** — fields not declared in the schema are rejected, so documents can't
  drift from their definition.
- **Timestamps** — `createdAt` and `updatedAt` are maintained automatically.
- **Indexes** on the fields queried most:
  - `User` — `email`
  - `Product` — `slug`
  - `Order` — `user` and `status`

## Access rules

Data access is scoped by who is asking:

- **Customers** — every customer query is scoped to the **signed-in user's id**. A
  customer only ever touches their own carts and orders; the user id is applied as a
  filter on every read and write, never taken from client input.
- **Admins** — admin queries are gated by **role**, not ownership. An admin's access is
  authorized by their `admin` role rather than by owning the records, so they can
  operate across all users' data where the role permits.
