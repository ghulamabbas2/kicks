# Git Conventions

## Commits

Commits follow **[Conventional Commits](https://www.conventionalcommits.org/)** with a
short, **imperative** subject.

Types:

- `feat` — a new feature
- `fix` — a bug fix
- `docs` — documentation only
- `refactor` — code change that neither fixes a bug nor adds a feature
- `test` — adding or updating tests
- `chore` — tooling, deps, or other maintenance

```
feat: add product catalog grid
fix: correct cart total rounding
docs: document payment flow
```

Keep the subject short and imperative ("add", not "added" / "adds").

## Branches

Branches are named by **type** and **feature**:

```
feat/product-catalog
fix/cart-total
```

## Workflow

- Each feature is built on its **own branch**.
- It is merged through a **pull request** — **never pushed straight to `main`**.
- PRs keep a **clean history**.
- A **human review step is required before merge**.
