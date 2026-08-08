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

> **Build-time vs. runtime vars.** Because the client is built on the dyno,
> Vite inlines every `VITE_`-prefixed config var into the bundle **at build time** —
> they must exist as Heroku config vars **before the build runs**, and changing one
> requires a redeploy (a plain `heroku restart` won't pick it up). Server vars
> (`MONGODB_URI`, `STRIPE_SECRET_KEY`, …) are read at **runtime**, so a restart is enough.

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
4. Set **config vars** on the production app and on the Review App config (see the
   table below). `JWT_SECRET` is auto-generated per app by `app.json`. Keep production
   and preview `MONGODB_URI` pointed at **different** Atlas databases.

## Data (MongoDB Atlas)

- MongoDB runs on **MongoDB Atlas** (free tier).
- **Production** and **previews** use **separate databases**.
- The database is chosen by the **`MONGODB_URI`** config var — production sets the
  production URI; each Review App inherits a throwaway one from `app.json`.

## Config vars

All secrets live in **Heroku config vars**, **never in the repo** (see
[`security.md`](security.md)), and are set per environment so nothing is shared into
version control.

| Var                           | Scope          | Set by                    | Notes                                                                                                                                  |
| ----------------------------- | -------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                    | server         | `app.json` (`production`) | Enables static-client serving + HTTPS upgrades.                                                                                        |
| `NPM_CONFIG_PRODUCTION`       | build          | `app.json` (`false`)      | Keeps dev deps available during the build.                                                                                             |
| `JWT_SECRET`                  | server         | `app.json` (generated)    | Auto-generated per app.                                                                                                                |
| `JWT_EXPIRES_IN`              | server         | `app.json` (`7d`)         | —                                                                                                                                      |
| `AUTH_COOKIE_NAME`            | server         | `app.json` (`token`)      | —                                                                                                                                      |
| `MONGODB_URI`                 | server         | **you**                   | **Different** DB for prod vs. each preview.                                                                                            |
| `STRIPE_SECRET_KEY`           | server         | **you**                   | `sk_...` — server only.                                                                                                                |
| `STRIPE_WEBHOOK_SECRET`       | server         | **you**                   | `whsec_...` from the Stripe webhook endpoint.                                                                                          |
| `CLOUDINARY_CLOUD_NAME`       | server         | **you**                   | —                                                                                                                                      |
| `CLOUDINARY_API_KEY`          | server         | **you**                   | —                                                                                                                                      |
| `CLOUDINARY_API_SECRET`       | server         | **you**                   | —                                                                                                                                      |
| `VITE_STRIPE_PUBLISHABLE_KEY` | **build-time** | **you**                   | `pk_...` — public, baked into the client bundle. Must match the mode (test/live) of `STRIPE_SECRET_KEY`; changing it needs a redeploy. |

`VITE_`-prefixed vars are the only client-side ones, and they are inlined at build
time — set them **before** the build (see the build-time note above). Everything else is
read by the server at runtime.

### GitHub secret (for the PR-comment bot)

One secret lives on the **GitHub** side, not Heroku: `HEROKU_API_KEY`, a Heroku
authorization token used by [`.github/workflows/review-app-comment.yml`](../.github/workflows/review-app-comment.yml)
to look up a PR's Review App URL and post it as a comment. Create it with
`heroku authorizations:create` and store it via `gh secret set HEROKU_API_KEY`. The CI
workflow itself needs **no** secrets.

Because Review Apps deploy only after CI is green, the comment workflow triggers on the CI
run **completing successfully** (`workflow_run`), not on `pull_request` — so it starts
polling Heroku when the build actually begins rather than wasting ~10 minutes waiting for a
build that CI is still gating. (`workflow_run` always runs the copy on `main`, so edits to
this workflow take effect only once merged.)

## Quick reference

| Environment | Trigger         | Lifetime                 | Database            |
| ----------- | --------------- | ------------------------ | ------------------- |
| Production  | Merge to `main` | Long-lived Eco dyno      | Production Atlas DB |
| Review App  | PR opened       | Destroyed on merge/close | Throwaway Atlas DB  |

CI builds before every deploy in both cases.
