---
name: create-feature
description: Build/implement a feature after its plan is approved. Use whenever the user starts building, implementing, coding, or "let's build it / start on it / go ahead and implement" an already-approved feature. Reads the approved plan and relevant /docs, pulls live library docs via Context7, then writes code only. Does NOT write tests, run QA, or commit — stops and hands back when the build is done.
---

# Create Feature

Run this **after a plan has been approved** (typically the plan written by `plan-feature` to `./plans/<branch>.md`). Its job is to implement the feature — code only.

## Workflow

1. **Load the approved plan.** Determine the branch with `git branch --show-current` and read `./plans/<branch>.md`. If no plan exists, stop and tell the user to run `plan-feature` first — do not improvise a feature without an approved plan.

2. **Read the relevant docs first.** Always consult `docs/architecture.md`, `docs/database.md`, and `docs/api.md`. Then read the doc(s) matching the feature area:
   - Auth / login / roles → `docs/auth.md`, `docs/security.md`
   - UI / pages / components → `docs/ui.md`
   - Payments / checkout / orders → `docs/payments.md`
   - Admin features → `docs/admin.md`
   - Input handling / errors → `docs/errors-and-validation.md`
   - Any code → `docs/coding-standards.md`

3. **Pull live library docs via Context7.** Before writing code that uses Express, Mongoose, React, Stripe, Zod, or any external library, fetch current docs through Context7 (`resolve-library-id` → `query-docs`). Do not rely on training data for API signatures, config, or version-specific behavior. If Context7 has no entry for a library, say so before proceeding.

4. **Build the feature** following the approved plan and the conventions in `/docs`. Implement the server and client changes the plan specifies. If reality forces a deviation from the plan, note it in your final report.

## Scope — code only

This skill writes **code only**. It does **not**:

- write tests — the user triggers `write-tests` when ready
- run QA or the QA scenarios — the user triggers `run-qa-suite` when ready
- commit, push, or open a PR

## When done

Stop and **report in 2–3 lines** what was built (key files/endpoints/components and any deviation from the plan), then hand back. Do not proceed to tests, QA, or commits — the user will trigger `write-tests` and `run-qa-suite` explicitly.
