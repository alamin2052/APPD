# WORKPLAN.md — index to the master workplan

**Status: INCOMPLETE TRANSFER.** The owner supplied the full workplan as `CM2.md`
(97,581 bytes, revised baseline + v2/v3 audit notes). That full text is not yet in the repository;
copy it to this file verbatim before any functional phase begins. Until then this index is the
working reference, and `BLOCKERS.md` records the gap. Do not paraphrase requirements into code
from memory — read `CM2.md` (owner copy) first.

## Scope lock (WORKPLAN 2.2)

One-store e-commerce website for Bangladesh: customer storefront + basic admin panel, one backend,
one PostgreSQL database. **Out of scope:** suppliers, procurement/purchase orders, goods receiving,
payables, multiple warehouses, stock transfers/stocktakes, barcode printing, inventory costing,
accounting journals/ledgers, COD settlement accounting, profit reporting, generic approval engines,
per-user permission overrides, enterprise audit/reporting.

## Confirmed architecture (section 3)

- Storefront and admin: Next.js + React + TypeScript, separate apps and origins.
- API: NestJS modular monolith (modules: auth, staff, catalog, media, inventory, pricing, cart,
  checkout, orders, payments, refunds, shipping, returns, reviews, wishlist, notifications,
  content, support, reports, settings, audit) + separate worker process.
- PostgreSQL 17/18, Prisma 7 pinned, Redis + BullMQ, S3-compatible object storage.
- Tailwind + shadcn-style primitives, React Hook Form + Zod, OpenAPI, Docker, Vitest/Playwright.
- Money: BDT base and charge currency, `Asia/Dhaka`; display currencies are estimates.
- Guest-only checkout; OTP-verified order lookup and wishlist; unguessable order numbers.

## Phases (Part VIII, run in order; each gate is mandatory)

1. Architecture, environment, test harness, ADRs, threat model, ERD/state machines.
2. Authentication, permissions, notifications/OTP, audit, admin shell, atomic stock prototype.
3. Catalog and storefront shell + storefront pages.
4. Inventory correctness: reservations, no overselling (concurrency tests).
5. Cart, checkout, orders, coupons, tax/delivery configuration.
6. Payments: adapters, verify-first, idempotency, reconciliation.
7. Courier, delivery, tracking.
8. Returns, refunds, notification lifecycle.
9. Content, reviews, inquiries, reports.
10. Hardening, accessibility, backup/restore, launch-readiness report (no production launch).

UI milestones UI-0 to UI-8 (directive section 8) run inside/alongside these phases; UI-0 to UI-2
precede the next functional phase.

## Key supporting documents

- `docs/ui/UI_ADOPTION_DIRECTIVE.md` — approved UI direction.
- `DECISIONS.md` — every ADR, including AUTO-DECIDED provisional ones.
- `TASKS.md` — phase and UI milestone status.
