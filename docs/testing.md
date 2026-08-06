# Testing

Two layers of tests, each with its own tool and scope: **unit tests** for isolated logic
and **end-to-end tests** for full user flows.

## Unit tests

- Written with **Jest**, run through **ts-jest** so specs are TypeScript with no separate
  compile step.
- Cover **pure functions, services, and Zod schemas** — logic that can be exercised in
  isolation without a browser or a running server.
- Each test file lives **next to the file it tests**, named `*.test.ts` (e.g.
  `price.ts` → `price.test.ts`).

## End-to-end tests

- Written with **Playwright Test**, driven by the **run-qa-suite** skill.
- Spec files are committed as `*.spec.ts`, with a single **`playwright.config.ts` at the
  project root**.
- The suite **runs in CI**.
- E2E tests run against a **separate test database** — **never dev or prod** — so a run can
  freely create, mutate, and delete data.

## Rules for every test

- **Independent.** No shared state and no test-order dependencies — any test must pass on
  its own and in any order.
