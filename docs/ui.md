# UI

> **Before building or editing any frontend UI, use the `frontend-design` skill.**
> Invoke it at the start of any work that creates or reshapes UI — pages, feature
> components, layout, styling, or visual direction — and follow its guidance so the
> result stays distinctive and intentional rather than templated.

The Kicks interface is built with **shadcn/ui** primitives on top of **Tailwind CSS**.
The visual direction draws from Shopify storefronts: clean, product-first, generous
whitespace, and restrained typography that lets the products carry the page.

## Component conventions

Components are layered from generic to specific:

- **shadcn primitives** live in `client/src/components/ui` — Button, Input, Dialog,
  Table, Card, etc. These are added via the CLI (`npx shadcn@latest add <name>` from the
  `client/` directory) and are edited in place. Treat them as the base vocabulary; keep
  them generic and unaware of any feature.
- **Feature components** live in `client/src/features/[feature]`. They **compose**
  primitives into feature-specific pieces (e.g. a `ProductCard` built from `Card`,
  `Button`, and an image). Feature logic and data fetching belong here, not in the
  primitives.
- **Pages** in `client/src/pages` assemble feature components into routed views.

The rule of thumb: primitives know nothing about the domain, feature components know
about one feature, pages compose features.

## Layout patterns

### Storefront

- **Product grid** — responsive grid of product cards; product-first with ample gutters
  and whitespace. Columns scale with breakpoint (details in [Breakpoints](#breakpoints)).
- **Product detail** — large imagery paired with variant selection (size), price, and an
  add-to-cart action.
- **Cart drawer** — a slide-over (shadcn `Sheet`/drawer) listing line items, quantities,
  and subtotal, dismissible without leaving the page.
- **Checkout** — a focused, low-distraction flow. Exact steps: TBD.

### Admin

- **Data tables** — shadcn `Table` for listing products, orders, and users, with
  sorting/pagination. Column definitions: TBD.
- **Forms** — shadcn form primitives (`Form`, `Input`, `Select`) for create/edit of
  products and other entities, with validation surfaced inline.
- **Stat cards** — compact `Card`-based tiles summarizing key metrics on the admin
  dashboard. Which metrics: TBD.

## Design tokens

Tokens are expressed through Tailwind's scale and shadcn's CSS variables
(`client/src/index.css`). Where a project-specific decision hasn't been made yet, the
value is marked **TBD** rather than invented.

### Type scale

Uses Tailwind's default text scale (`text-sm`, `text-base`, `text-lg`, `text-xl`,
`text-2xl`, …). Font family, and any custom scale overrides or a defined heading ramp:
**TBD**.

### Spacing

Uses Tailwind's default spacing scale (4px base unit — `p-4`, `gap-6`, `space-y-8`, …).
Whitespace should lean generous to match the product-first feel. Any custom spacing
tokens: **TBD**.

### Radius

Driven by shadcn's `--radius` CSS variable in `client/src/index.css`, consumed via
Tailwind's `rounded-*` utilities. The concrete `--radius` value / scale: **TBD** (confirm
against `index.css`).

### Breakpoints

Uses Tailwind's default breakpoints unless overridden:

| Token | Min width |
| ----- | --------- |
| `sm`  | 640px     |
| `md`  | 768px     |
| `lg`  | 1024px    |
| `xl`  | 1280px    |
| `2xl` | 1536px    |

Any custom breakpoints or per-breakpoint grid column counts: **TBD**.

## Color

Base color is `neutral` (shadcn), with light/dark themes driven by CSS variables in
`client/src/index.css`. Brand/accent colors: **TBD**.
