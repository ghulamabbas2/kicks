# Deployment

How Kicks ships. Production and every pull request run on **Heroku**, with data on
**MongoDB Atlas**. Secret handling is covered in [`security.md`](security.md); this doc
is the deploy topology.

## One app serves both tiers

Kicks deploys as a **single Heroku app**: the Express server serves the REST API **and**
the built React + Vite client bundle. The build compiles the client to static assets,
and the server serves them alongside `/api`, so there is one process and one origin in
production — no separate static host.

The runtime is defined so it's reproducible from the repo:

- **`Procfile`** — the web dyno command: `web: node server/dist/index.js`.
- **`app.json`** — describes the app for Heroku: buildpack, config vars, the Eco
  `formation`, and the `environments.review` block. This is what makes Review Apps
  reproducible.
- **Root `package.json`** — `heroku-postbuild` runs `npm run build` (shared → server →
  client); `engines` pins Node/npm so local, CI, and Heroku match.

### How a build turns into one running app

1. Heroku runs `npm ci` at the repo root (installs all workspaces, incl. dev deps).
2. `heroku-postbuild` runs `npm run build`: builds `@kicks/shared` first (server and
   client import from its `dist/`), then the server (`tsc`), then the client
   (`vite build` → `client/dist`). Test files are excluded from every workspace's
   compiled output.
3. Heroku prunes dev dependencies (`NPM_CONFIG_PRODUCTION=false` keeps them available
   _during_ the build).
4. The `Procfile` starts the Express server. In production (`NODE_ENV=production`) it
   serves `client/dist` as static assets and falls back to `index.html` for client-side
   routes, alongside `/api`. Unmatched `/api/*` paths return a JSON 404, never the SPA.

Because the client is served **same-origin**, the browser calls `/api/...` directly and
CORS never applies to the app itself. The Express `helmet` CSP is widened just enough to
allow **Stripe.js** and **Cloudinary** images (see [`security.md`](security.md)).

## Production

- A **long-lived app** on an **Eco dyno**.
- **Deploys on merge to `main`** — merging a PR is what ships to production.
- **CI builds before every deploy**; a failing build does not deploy.
- Points at the **production Atlas database** via the `MONGODB_URI` config var.

## Review Apps (per pull request)

Every pull request gets its own **Review App** through a **Heroku Pipeline**:

- An **isolated preview** with its **own URL**, created **when the PR is opened**.
- **Auto-destroyed** when the PR is **merged or closed** — nothing lingers.
- Pointed at a **throwaway Atlas database**, provisioned from `app.json` so each preview
  is self-contained and never touches production data.

This means production and previews run on **separate databases**, both selected by the
same `MONGODB_URI` config var — the value differs per environment. The
`environments.review` block in `app.json` marks `MONGODB_URI` as required for previews;
set the throwaway Atlas URI on the pipeline's Review App config so every preview inherits
an isolated database and never points at production.

## CI gate (GitHub Actions)

`.github/workflows/ci.yml` runs on every push and pull request and must pass before
Heroku deploys:

- **Build** (`npm run build`) — mirrors `heroku-postbuild`, so a broken build fails in CI
  first.
- **Lint** (`npm run lint`), **Typecheck** (`npm run typecheck`), **Test** (`npm test`).

Enable **"Wait for CI to pass before deploy"** on both the production app's automatic
deploys and the pipeline's Review Apps, so a red build never ships.

## One-time Heroku setup

1. Create a **Pipeline** and add the production app to its **production** stage.
2. Connect the pipeline to this GitHub repo; enable **automatic deploys** from `main`
   with **wait for CI**.
3. Enable **Review Apps** on the pipeline (destroy on PR merge/close, create on open) —
   they read `app.json`.
4. Set **config vars** on the production app and on the Review App config: `MONGODB_URI`,
   `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and the `CLOUDINARY_*` keys. `JWT_SECRET`
   is auto-generated per app by `app.json`. Keep production and preview `MONGODB_URI`
   pointed at **different** Atlas databases.

## Data (MongoDB Atlas)

- MongoDB runs on **MongoDB Atlas** (free tier).
- **Production** and **previews** use **separate databases**.
- The database is chosen by the **`MONGODB_URI`** config var — production sets the
  production URI; each Review App inherits a throwaway one from `app.json`.

## Secrets

- All secrets live in **Heroku config vars**, **never in the repo** (see
  [`security.md`](security.md)).
- `MONGODB_URI` and any other keys are set per environment (production vs. each Review
  App), so no secret is shared into version control.

## Quick reference

| Environment | Trigger         | Lifetime                 | Database            |
| ----------- | --------------- | ------------------------ | ------------------- |
| Production  | Merge to `main` | Long-lived Eco dyno      | Production Atlas DB |
| Review App  | PR opened       | Destroyed on merge/close | Throwaway Atlas DB  |

CI builds before every deploy in both cases.
