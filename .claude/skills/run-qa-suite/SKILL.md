---
name: run-qa-suite
description: Write and run the end-to-end QA suite for a feature with Playwright Test, following docs/testing.md. Use whenever the user asks to run QA, run the QA suite, run the E2E/end-to-end tests, or exercise a feature's QA scenarios — e.g. "run QA", "run the QA suite", "run the e2e tests", "QA this feature". Reads the QA Scenarios from ./plans/<current-branch>.md, writes committed *.spec.ts files against the test database, runs them, and reports each scenario pass/fail. Does NOT fix code and does NOT commit; on failure it stops and hands back.
---

# Run QA Suite

Write and run the **end-to-end QA suite** for the current feature with **Playwright Test**,
following `docs/testing.md`. Turn the feature's planned QA Scenarios into committed spec
files, run them against the **test database**, and report the results.

This skill **does not fix code** and **does not commit**. On any failure, it **stops and
hands back** for the user to decide the fix.

## Workflow

1. **Read `docs/testing.md` first.** It is the authority on the E2E layer. Follow it exactly:
   - E2E tests use **Playwright Test**.
   - Spec files are committed as `*.spec.ts`, with a single **`playwright.config.ts` at the
     project root**.
   - Tests run against a **separate test database — never dev or prod**.
   - Every test is **independent** — no shared state, no test-order dependencies.

2. **Find the feature's plan.** Determine the current branch (`git branch --show-current`)
   and open `./plans/<current-branch>.md` (the branch name may contain a `/`, e.g.
   `feat/auth` → `plans/feat/auth.md`). If the plan or its **QA Scenarios** section is
   missing, stop and say so — there is nothing to run.

3. **Read the QA Scenarios section.** Each numbered scenario is one end-to-end behavior to
   verify. These, not your own guesses, define the suite.

4. **Set up Playwright if needed.** Ensure a root `playwright.config.ts` exists and points
   at the **test database** (never dev or prod — verify the DB/env the config and its
   `webServer` use). Pull current Playwright config/API details through **Context7** before
   writing config or specs; do not rely on memory for the API.

5. **Write one committed `*.spec.ts` per scenario** (or a clearly-named spec grouping
   related scenarios), each mapping to a numbered QA Scenario and asserting exactly what
   that scenario describes. Keep every spec **independent** — it must pass on its own and in
   any order; set up and tear down its own data against the test DB. Follow
   `docs/coding-standards.md` for TypeScript/import conventions.

6. **Run the suite** against the test database (e.g. `npx playwright test`). Let it run;
   capture pass/fail per spec.

## Scope — write and run, do not fix or commit

This skill **writes specs and runs them**. It does **not**:

- fix, edit, or refactor application code to make a test pass
- commit, push, or open a PR
- write Jest unit tests — that's the `write-tests` skill

## When done

Report **each QA Scenario as pass or fail with a one-line note**, then hand back.

- If **everything passes**, say so and stop.
- If **anything fails**, **stop and wait** for the user to decide the fix — do not attempt a
  fix yourself and do not commit. Give enough detail (which scenario, the failing assertion
  or error) for the user to decide.
