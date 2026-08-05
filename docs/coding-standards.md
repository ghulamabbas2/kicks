# Coding Standards

These conventions apply across every workspace — `client`, `server`, and `shared`.

## Language

- **TypeScript with strict mode on**, across client and server. The shared
  `tsconfig.base.json` is strict and additionally enables `noUncheckedIndexedAccess`,
  `verbatimModuleSyntax`, and `isolatedModules`.
- **No `any`.** Use precise types; reach for `unknown` and narrow when a type is genuinely
  open.
- **No `@ts-ignore` / `@ts-expect-error` without a comment** on the same line explaining
  why the suppression is necessary.

## Formatting & linting

- Code is formatted with **Prettier** (`npm run format`; `format:check` to verify).
- Code is linted with **ESLint** (`npm run lint`; `lint:fix` to autofix).
- Both must pass before code is considered done.

## Imports

Imports are ordered in three groups:

1. **External packages** (e.g. `express`, `react`, `zod`)
2. **Internal aliases** (e.g. `@kicks/shared`, `@/…`)
3. **Relative imports** (e.g. `./product-service`, `../utils`)

```ts
import { Router } from 'express';

import { ProductSchema } from '@kicks/shared';

import { productService } from './product-service';
```

## Functions

- Use **function declarations** with **typed parameters and an explicit return type**:

  ```ts
  function getProductBySlug(slug: string): Promise<Product | null> {
    // ...
  }
  ```

- Prefer declarations over arrow-function expressions for named, reusable functions.

## Async

- Use **`async` / `await`** for all asynchronous work.
- **Never `.then()` chains.**

## Errors

- Throw **real `Error` objects** (or subclasses), never strings.

  ```ts
  throw new Error('Product not found'); // ✅
  throw 'Product not found';            // ❌
  ```

## Shared types

- Shared types are defined **once in `/shared`** and imported by both client and server.
- **Never duplicate** a type across client and server — if both sides need it, it belongs
  in `@kicks/shared`.
