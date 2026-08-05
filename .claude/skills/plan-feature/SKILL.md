---
name: plan-feature
description: Plan and scope a new feature before any code is written. Use whenever the user starts, plans, scopes, or designs a new feature, endpoint, page, or capability — or says things like "let's add", "I want to build", "new feature", "how should we approach", or "plan out". Enters Plan Mode, drafts a docs-aligned technical plan (server + client files, referenced /docs), waits for explicit approval, then writes the approved plan to ./plans/<branch>.md. No code until the plan is approved.
---

# Plan Feature

Run this at the **start of every new feature, before any code is written**. Its job is to produce a short, docs-aligned technical plan and get explicit approval before implementation.

## Workflow

1. **Enter Plan Mode.** Call `EnterPlanMode` immediately. Do not create or edit any application code while planning.

2. **Read the relevant docs first.** Always consult `docs/architecture.md`, `docs/database.md`, and `docs/api.md`. Then read the doc(s) matching the feature area:
   - Auth / login / roles → `docs/auth.md`, `docs/security.md`
   - UI / pages / components → `docs/ui.md`
   - Payments / checkout / orders → `docs/payments.md`
   - Admin features → `docs/admin.md`
   - Input handling / errors → `docs/errors-and-validation.md`
   - Any code → `docs/coding-standards.md`

   The plan must stay consistent with these conventions and reference them explicitly.

3. **Draft the plan** using the structure below. Keep it short and technical — file lists, not prose.

4. **Wait for explicit approval.** Present the plan via `ExitPlanMode` and stop. Do not write any code until the user approves. If they request changes, revise and re-present.

5. **On approval, persist the plan.** Determine the branch with `git branch --show-current`, then write the approved plan to `./plans/<branch>.md` (create the `plans/` directory if needed). Only then hand off to implementation.

## Plan structure

```markdown
# <Feature name>

## Summary

One or two sentences on what the feature does.

## Referenced docs

- docs/architecture.md — <why relevant>
- docs/database.md — <why relevant>
- docs/api.md — <why relevant>
- docs/<feature-area>.md — <why relevant>

## Server changes

- `server/src/...` — created | changed — <what and why>
- Models / schemas (shared) — <if any>
- Routes / endpoints — <method + path, per docs/api.md>

## Client changes

- `client/src/...` — created | changed — <what and why>
- Pages / components / API calls — <what>

## QA Scenarios

1. **Happy path** — <what the user does> → <what should happen>
2. **Auth boundary** — <unauthenticated / bad token action> → <expected rejection>
3. **Role boundary** — <customer attempts admin action, or vice versa> → <expected>
4. **Validation** — <invalid / missing input> → <expected 400 + field errors>
5. **Edge case** — <boundary condition> → <expected>
```

## QA Scenarios requirements

End every plan with **3–6 concrete scenarios**, one line each (what the user does → what should happen). Cover, as applicable:

- **Happy path** — the core flow succeeds.
- **Auth boundary** — unauthenticated or invalid-token access is rejected.
- **Role boundary** — customer vs admin: the wrong role is denied.
- **Validation** — invalid/missing input yields a typed 400 with field errors (see `docs/errors-and-validation.md`).
- **Edge cases** — empty states, duplicates, limits, concurrent actions, etc.

Make each scenario concrete (real inputs and expected outcomes), not generic.
