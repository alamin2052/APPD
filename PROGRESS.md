# PROGRESS.md

**Resume point:** Phase 1 (foundations) alongside UI-2 remainder. Last updated 5 Dec 2026.

## Current state

- **Branch:** `freebuff/6f25cf3907c905a998b29616`
- **Latest commit:** UI-0/UI-1 foundation is in the working tree; commit it as the first milestone
  commit (`git add` + message in `CHANGELOG.md` style).
- **Remote push:** not pushed (no push requested).
- **Current phase:** Phase 1 started; UI-0 and UI-1 complete, UI-2 in progress.
- **What exists:** npm-workspace monorepo; `apps/storefront` Next.js 16 app with the approved
  tokens, self-hosted Sora/Manrope/Hind Siliguri, a home scaffold and the dev-only `/dev/ui`
  component gallery; `packages/design-tokens`; `packages/contracts` (status enums, tone map,
  labels); `packages/ui` (primitives + `ui.css`); governance documents; approved sample copy;
  conformance matrix; baseline capture script.
- **What does not exist yet:** API, database, Docker, CI, admin app, auth, catalog, cart/checkout,
  all business logic. No Playwright browsers, so no baseline screenshots and no axe/Playwright
  evidence yet.

## Verification last run (5 Dec 2026)

```
npm run verify:tokens     # PASS - no raw hex outside token sources
npm run verify:contrast   # PASS - 16/16 pairs (AA)
npm run typecheck         # PASS - tsc --noEmit for the storefront app (package sources are
                          #        type-checked as imported modules by next build)
npm test                  # PASS - 4 files, 24 tests
npm run build             # PASS - Next.js 16.5, 3 routes, static prerender
```

Dev server: `next dev -H 0.0.0.0 -p 3000`, `/` and `/dev/ui` both answer 200 through the preview
host. **Not done:** baseline screenshots (no Playwright browser), axe/Playwright keyboard evidence,
and visual inspection of the gallery in a real browser. Bangla copy awaits native review.

## Exact next actions

1. Add the full workplan text to `WORKPLAN.md` (owner copy `CM2.md`).
2. Install Playwright + Chromium, run `node docs/ui/scripts/capture-baselines.mjs`, commit baselines.
3. Phase 1 infrastructure: Docker Compose for PostgreSQL 17 + Redis, NestJS API skeleton, Prisma 7,
   `.env.example`, ESLint/Prettier/CI, test harness with real PostgreSQL, architecture/threat-model
   docs and the ERD + state-machine documents.
4. Finish UI-2 remaining components and add axe + keyboard tests once Playwright is available.

## Files to read next

`WORKPLAN.md` → `DECISIONS.md` → `TASKS.md` → `docs/ui/UI_CONFORMANCE.md` → `AGENTS.md`.
