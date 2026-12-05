# PROGRESS.md

**Resume point:** Phase 1 — infrastructure and API skeleton. Last updated 5 Dec 2026.

## Current state

- **Branch:** `ui-2-conformance` (UI-0…UI-2 committed at `6c97d3a`; Phase 1 kickoff is the next commit).
- **Remote push:** not pushed (no push requested).
- **Phase:** UI-0…UI-2 **DONE**. Phase 1 **IN PROGRESS** (kickoff only).
- **Exists:** monorepo; design tokens; contracts; 25 UI primitives + gallery; 136 sample baselines;
  axe/keyboard evidence; Docker Compose for PostgreSQL 17 + Redis; `.env.example`; NestJS API with
  `GET /api/health`; architecture/ERD/threat-model/workflow documents; CI workflow; secret scan.
- **Does not exist:** database schema/migrations (Prisma 7), auth/staff/RBAC, catalog, cart,
  checkout, payments, admin app, worker, real CI run. Docker is not installed in this sandbox.

## Verification last run (5 Dec 2026)

```
npm run secret-scan        # PASS - 66 text files, no findings
npm run verify:tokens      # PASS
npm run verify:contrast    # PASS - 16/16 pairs (AA)
npm run typecheck          # PASS - api + storefront
npm test                   # PASS - 5 files, 26 tests
npm run build              # PASS - Next.js 16.5
npm run build:api          # PASS - tsc -> dist
node apps/api/dist/main.js # GET /api/health -> 200 {"status":"ok",...}
```

UI evidence:

```
node docs/ui/scripts/capture-baselines.mjs   # 136/136 sample screenshots, 0 failures
node docs/ui/scripts/verify-gallery.mjs http://127.0.0.1:3002
  # axe 0 serious/critical; focus ring, tabs arrows, dialog focus/trap/Esc, chip aria-pressed
  # PASS in EN and BN at 360 and 1280 px
```

Not verified: Docker/PostgreSQL/Redis bring-up (no Docker), migrations (none yet), CI (never run on
GitHub), real-device Bangla, native Bangla copy review.

## Exact next actions

1. Owner: place the original `CM2.md` file in the repository so `WORKPLAN.md` can be byte-identical
   (`BLOCKERS.md` B-1). The index currently in place is not a substitute for the full text.
2. Phase 1 continuing: Prisma 7 schema + first migration against PostgreSQL 17 (needs Docker or a
   database URL), request validation (Zod), structured logging, and the real-DB test harness.
3. Then Phase 2: staff auth, RBAC, 2FA, OTP/notifications, audit, admin shell, atomic stock
   prototype with a concurrency test.

## Files to read next

`WORKPLAN.md` → `DECISIONS.md` → `TASKS.md` → `docs/architecture/*` → `docs/reports/ui-2-milestone.md`.
