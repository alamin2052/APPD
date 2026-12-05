# Phase 1 kickoff report (partial phase)

**Date:** 5 Dec 2026 · **Branch:** `ui-2-conformance` · **Status:** IN PROGRESS (not a phase-gate claim)

## Delivered in this increment

- `docker-compose.yml` (PostgreSQL 17 + Redis 7, healthchecks, AOF `noeviction` for queues) and
  `.env.example` with no real secrets.
- NestJS 11 API skeleton in `apps/api`: `GET /api/health`, explicit two-origin CORS with credentials,
  shutdown hooks, `tsc` build and unit tests.
- Architecture set: system context, container/module map, draft ERD, first-pass STRIDE threat model,
  order lifecycle, payment lifecycle, stock reservation/oversell design.
- CI workflow (secret scan → token policy → contrast → typecheck → tests → storefront build → API
  build) and a deterministic, dependency-free `scripts/secret-scan.mjs`.
- Evidence tooling that works without root: Playwright library/font bootstrap and the gallery
  accessibility/keyboard suite.

## Commands and actual results

```
npm run secret-scan      PASS (85 files)
npm run verify:tokens    PASS
npm run verify:contrast  PASS (16/16 pairs)
npm run typecheck        PASS
npm test                 PASS (26 tests, 5 files)
npm run build            PASS
npm run build:api        PASS
node apps/api/dist/main.js && curl /api/health   PASS 200
```

Not run: Docker/PostgreSQL/Redis (Docker absent), Prisma migrations (no schema yet), GitHub Actions
(no CI run performed).

## P-rules applied so far

| Rule | Application |
|---|---|
| P1 source of truth, scope lock | `WORKPLAN.md` index + explicit 2.2 exclusions; nothing out of scope built. Full workplan text still missing (B-1). |
| P2 autonomy, P2.1 decision protocol | 13 ADRs written (UI-001…UI-008, STACK-001…STACK-005); business-dependent items left provisional with owner actions. |
| P3 GitHub delivery | Commits on a dedicated branch. No push (not requested), no force-push, no remote rewriting. |
| P4 supervisor | **Not yet implemented.** Deterministic checks exist; the independent reviewer role is pending. |
| P5 capability discovery | Verified Node 24.22.1, npm 11.19.1, git 2.43, Playwright 1.56 + Chromium 141 (via extracted libs); Docker, gitleaks and `gh` unavailable. Recorded in `DECISIONS.md`. |
| P6 repository inspection and memory | Required files created and kept current (`AGENTS.md`, `DECISIONS.md`, `TASKS.md`, `PROGRESS.md`, `OWNER_ACTIONS.md`, `BLOCKERS.md`, `CHANGELOG.md`, `SECURITY.md`, `CONTRIBUTING.md`). |
| P7 phase loop | UI milestones planned, implemented, verified; Phase 1 plan written before code. |
| P8 phase gate | Not claimed: Phase 1 is incomplete (migrations, real-DB harness, lint, supervisor). UI conformance gate applied with axe/keyboard evidence and matrix rows. |
| P9 Hard Stops | No credentials, provider contracts, legal text, prices or business data invented; providers are `disabled`/`log` placeholders. |
| P10 invariants | Applied in design (server authority, atomic stock, verify-first payments) and encoded in `docs/workflows`; no business code exists to enforce them yet. |
| P11 UI quality | Tokens, states, keyboard and axe evidence; **gap:** admin viewports (768/1536) not yet exercised. |
| P12 final delivery | Not applicable yet. |
| P13 untrusted content | Attachments and the sample treated as data; no remote script piped to a shell; no sudo used beyond a refused attempt. |
| P14 verification tiers | No integration exists; all provider work remains T0. |
| P15 context and reporting | One-page reports (`docs/reports/`), decisions and state kept in files, not only in chat. |

## Next action

Prisma 7 schema and first migration against PostgreSQL 17 (needs Docker or a database URL), then the
real-database test harness and request validation, before Phase 2 authentication work begins.
