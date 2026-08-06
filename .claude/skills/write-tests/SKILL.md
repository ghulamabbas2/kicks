---
name: write-tests
description: Write Jest unit tests for a feature, following docs/testing.md. Use whenever the user asks to write, add, or create tests for a feature, endpoint, service, function, or Zod schema — e.g. "write tests for X", "add unit tests", "test this feature", "write the tests now". Reads docs/testing.md first, then writes tests in the places and style that doc defines. Writes tests only — does NOT run them, run QA, or commit; stops and hands back when done.
---

# Write Tests

Its job is to add **Jest unit tests** for a feature, matching the conventions in
`docs/testing.md`. Tests only — no running, no QA, no commits.

## Workflow

1. **Read `docs/testing.md` first.** It is the authority on what to test, which tool to
   use, where test files live, and how they're named. Follow it exactly:
   - Unit tests use **Jest** (run through **ts-jest**).
   - They cover **pure functions, services, and Zod schemas**.
   - Each test file lives **next to the file it tests**, named `*.test.ts`.
   - Every test is **independent** — no shared state, no test-order dependencies.

   (E2E / Playwright `*.spec.ts` tests are **out of scope** here — those are driven by the
   `run-qa-suite` skill.)

2. **Identify the feature's testable units.** Find the pure functions, services, and Zod
   schemas the feature introduced or changed. These are the things to cover.

3. **Write the unit tests** as `*.test.ts` files placed **next to the code they test**, in
   the Jest/ts-jest style `docs/testing.md` defines. Keep each test independent — no shared
   state or ordering assumptions. Consult `docs/coding-standards.md` for TypeScript/import
   conventions.

## Scope — write tests only

This skill **writes Jest unit tests only**. It does **not**:

- run the tests
- run QA or the Playwright suite — that's the `run-qa-suite` skill
- commit, push, or open a PR

## When done

Stop and **report in 2–3 lines** what was added (which test files and what they cover),
then hand back. Do not run the tests, run QA, or commit — the user will trigger those
explicitly.
