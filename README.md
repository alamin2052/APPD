# Novacart — Bangladesh e-commerce storefront and admin panel

One-store e-commerce website (customer storefront + basic admin panel), built to the master
workplan with the owner-approved Novacart design language.

**Status:** Phase 1 foundations. The design system, tokens, shared contracts and a dev component
gallery exist; the storefront shell, catalog, cart, checkout, payments and admin panel do not yet.

## Stack

- Next.js 16 + React 19 + TypeScript (storefront and admin, separate apps)
- NestJS modular monolith + PostgreSQL 17/18 + Prisma 7 + Redis/BullMQ *(Phase 1/2)*
- Tailwind CSS 4 with token-driven component styles
- Vitest for unit tests; Playwright for E2E and UI evidence *(not installed yet)*
- npm workspaces monorepo

## Run it

```bash
npm install
npm run dev
```

- `/` — scaffold home
- `/dev/ui` — component gallery in English and Bangla (dev builds only; 404 in production)

## Verify

```bash
npm run verify
```

Runs the raw-hex scan, token contrast checks (WCAG 2.2 AA), typecheck, unit tests and the production
build. Individual scripts: `verify:tokens`, `verify:contrast`, `test`, `build`.

## Layout

```
apps/storefront        Next.js storefront
packages/design-tokens semantic tokens, Tailwind theme, print stylesheet, contrast script
packages/contracts     status enums, tone map, labels, money formatting
packages/ui            component library + dev gallery components
docs/ui                approved sample, directive, conformance matrix, adoption plan
```

## Documents

`AGENTS.md` (rules) · `WORKPLAN.md` · `DECISIONS.md` · `TASKS.md` · `PROGRESS.md` ·
`OWNER_ACTIONS.md` · `BLOCKERS.md` · `SECURITY.md` · `CONTRIBUTING.md` ·
`docs/ui/UI_ADOPTION_DIRECTIVE.md`.

The brand name is a seeded placeholder; real business data, credentials and legal text are
owner-supplied and are never invented. Nothing here is deployed to production.
