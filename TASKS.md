# TASKS.md

Status: `TODO` · `IN PROGRESS` · `DONE` · `BLOCKED`
One phase at a time. A task is DONE only with evidence (command output, test name, or committed
artifact). UI milestones UI-0…UI-2 precede the next functional phase.

## UI milestones (directive section 8)

| ID | Scope | Status | Evidence / note |
|---|---|---|---|
| UI-0 | Preflight, sample placed, conformance matrix, ADR UI-001, adoption plan, baselines | DONE | 136/136 baselines captured (17 routes × 4 viewports × normal/reduced motion), Sora/Manrope recorded as rendered, `docs/ui/baseline/_manifest.json`. Conformance matrix and adoption plan committed. |
| UI-1 | Tokens, self-hosted fonts, Bangla fallback, contrast fixes, tone map, budgets | DONE | `packages/design-tokens/*`, `npm run verify:contrast` all pairs pass, `packages/contracts/src/status.test.ts`, ADR UI-005 budgets. Bangla specimen is in `/dev/ui`; native review pending. |
| UI-2 | `packages/ui` components and dev gallery | DONE (remaining new components listed below) | axe 0 serious/critical + 7 keyboard checks pass in EN and BN at 360/1280 (`docs/ui/conformance/gallery-report.json`); screenshots committed. 25 primitives implemented: button, card, tag, badge, status/stock tag, inputs (text, textarea, select, checkbox, radio card, phone, OTP), filter chips, tabs, table, pagination, steps, meter, alert, toast queue, skeleton, empty/error/permission states, dialog/drawer/confirm, product art, price, stat, breadcrumb, accordion. Gallery at `/dev/ui`. Still missing: charts, carousel, gallery/zoom, mega menu, dock, sidebar, promo band, announcement bar, rating, count-up, unsaved-changes guard, production axe/Playwright evidence. |
| UI-3 | Storefront shell (header, mega menu, drawer, bottom nav, announcement bar, footer, cookie center, search overlay, 404/error/offline) | TODO | Needs categories/navigation/search APIs or labelled fixtures. |
| UI-4 | Admin shell (login/2FA, sidebar, top bar, dock, table/form patterns, dashboard, notifications) | TODO | Needs Phase 2 auth and nav manifest. |
| UI-5 | Storefront pages per directive 4.1 | TODO | With Phases 3, 5, 7, 8, 9. |
| UI-6 | Admin pages per directive 4.2 | TODO | With Phase 2 and later phases. |
| UI-7 | Effects layer behind the rules | TODO | After UI-3 + home page; budgets with effects on. |
| UI-8 | Hardening: visual regression, accessibility sweep, Bangla review, final conformance report | TODO | Phase 10. |

## Functional phases

| Phase | Scope | Status |
|---|---|---|
| 1 | Repository + monorepo, Docker PostgreSQL/Redis, env templates, lint/typecheck/CI, test harness, ADRs, threat model, ERD, state machines | IN PROGRESS — see the Phase 1 task table below. |
| 2 | Staff auth, RBAC, 2FA, OTP/notifications, audit, admin shell, atomic stock prototype | TODO |
| 3 | Catalog + storefront shell/pages | TODO |
| 4 | Reservations, oversell protection, concurrency tests | TODO |
| 5 | Cart, checkout, orders, coupons, tax/delivery config | TODO |
| 6 | Payments: adapters, verify-first, idempotency, reconciliation | TODO |
| 7 | Courier, delivery, tracking | TODO |
| 8 | Returns, refunds, notifications | TODO |
| 9 | Content, reviews, inquiries, reports | TODO |
| 10 | Hardening, backup/restore, launch-readiness report | TODO |

## Phase 1 tasks (R5: each task lists the capabilities it needs)

`BLOCKED-ENV` means the work cannot be verified in this environment; the requirement is kept, not
weakened. Evidence must then come from CI service containers (R6 option 3).

| ID | Task | Needs | Status |
|---|---|---|---|
| P1-1 | Monorepo, tokens, contracts, UI foundation | CAP_NODE | DONE — committed at `6c97d3a` |
| P1-2 | Docker Compose PostgreSQL 17 + Redis, `.env.example` | CAP_DOCKER | DONE (files); bring-up **BLOCKED-ENV (CAP_DOCKER)** |
| P1-3 | NestJS API skeleton, `GET /api/health`, build | CAP_NODE | DONE — verified 200 |
| P1-4 | Architecture docs, ADRs, ERD draft, threat model, state machines | CAP_NODE | DONE |
| P1-5 | Prisma 7 schema and first migration against PostgreSQL 17 | CAP_DB | BLOCKED-ENV (CAP_DB, CAP_DOCKER) |
| P1-6 | Real-PostgreSQL test harness and concurrency suite | CAP_DB | Harness written (`scripts/test-db.mjs`); execution **BLOCKED-ENV (CAP_DB)** |
| P1-7 | Request validation (Zod) and structured logging | CAP_NODE | TODO |
| P1-8 | Lint configuration | CAP_NODE | TODO |
| P1-9 | Source integrity, doctor, checkpoint, gate-check, devcontainer, CI real-database job | CAP_NODE | DONE — `docs/ENV_STATUS.md`, `scripts/*`, `.devcontainer/`, CI |
| P1-10 | Phase 1 gate (`scripts/gate-check --phase 1`) | CAP_PUSH, CAP_DB | BLOCKED-ENV (CAP_PUSH, CAP_DB) — CI cannot run green until sources and DB evidence exist |

## Immediate next actions

1. Copy the full owner `CM2.md` to `WORKPLAN.md` (verbatim) — see `BLOCKERS.md`.
2. Install Playwright + Chromium and capture the sample baselines; commit `docs/ui/baseline/`.
3. Phase 1: Docker Compose (PostgreSQL 17, Redis), NestJS API skeleton, Prisma 7 init, env
   templates, lint/CI, real-DB test harness, ADRs for architecture/threat model/ERD.
4. UI-2 remainder: charts (SVG + table alternative), gallery/zoom, mega menu, dock, sidebar,
   announcement bar, promo band, rating, count-up, unsaved-changes guard.
