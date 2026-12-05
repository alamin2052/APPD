# Milestone report — UI-0 to UI-2 (design system foundation)

**Date:** 5 Dec 2026 · **Branch:** `ui-2-conformance` · **Phase:** UI-0…UI-2 (pre-functional)

## Scope delivered

- UI-0: approved sample placed read-only at `docs/ui/approved/novacart.html`; conformance matrix
  (`docs/ui/UI_CONFORMANCE.md`) covering every sample route, component and effect; adoption plan;
  ADR UI-001.
- UI-1: semantic tokens (CSS + TS + Tailwind `@theme`), print stylesheet, contrast verifier,
  self-hosted Sora/Manrope/Hind Siliguri, `:lang(bn)` typography, per-machine status tone map with
  exhaustiveness test, performance budgets (ADR UI-005).
- UI-2: 25 primitives in `packages/ui` (buttons, cards, tags, status/stock tags, fields, +880 phone,
  OTP, chips, real tabs, table, pagination, labelled steps, meter, alerts, toast queue, skeleton,
  empty/error/permission states, native-dialog modal/drawer, product art, price, stat, breadcrumb,
  accordion) and the bilingual gallery at `/dev/ui`.
- Visual baselines: 136 screenshots of the approved sample (17 routes × 4 viewports × normal and
  reduced motion) with an explicit font record.

## Commands run and results

| Command | Result |
|---|---|
| `npm run verify:tokens` | PASS — no raw hex outside token sources |
| `npm run verify:contrast` | PASS — 16/16 pairs at their AA target |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 4 files, 24 tests |
| `npm run build` | PASS — Next.js 16.5, 3 routes |
| `node docs/ui/scripts/capture-baselines.mjs` | PASS — 136/136 shots, 0 failures, Sora + Manrope recorded as rendered |
| `node docs/ui/scripts/verify-gallery.mjs http://127.0.0.1:3002` | PASS — axe 0 serious/critical and all 7 keyboard checks in EN and BN at 360 and 1280 px |
| `npm run secret-scan` | PASS — 66 tracked/untracked text files, no findings |

## Findings and fixes during the milestone

1. **Contrast** — the sample's primary gradient failed AA with white text (3.69:1 / 3.68:1).
   Corrected to `#7a5cf0` (4.55:1) and `#a844cc` (4.81:1), recorded in ADR UI-002.
2. **Chip count opacity** — axe flagged `.nc-chip > span` at 0.7 opacity; removed, contrast now passes.
3. **Scrollable table** — axe flagged the table wrapper as keyboard-inaccessible; it is now a
   focusable labelled region.
4. **Native dialog** — verified focus enters the dialog, stays trapped across 12 tabs, and Esc
   returns control (no dialog dependency).
5. **Environment** — the sandbox has no root, no system fonts and no browser libraries. Chromium
   libraries are extracted to `~/.pwlibs` (`scripts/setup-playwright.sh`), DejaVu + injected
   Sora/Manrope provide text, and `scripts/pw-env.sh` exports the paths. Recorded in
   `DECISIONS.md`/`BLOCKERS.md`.

## Decisions made

UI-002 contrast correction, UI-003 dark-only, UI-004 fonts, UI-005 budgets, UI-006 containers,
UI-007 per-machine tone map, UI-008 custom primitives over shadcn, STACK-001 npm workspaces,
STACK-002 versions, STACK-003 token-driven CSS layer.

## Integration tiers

No external integrations in this milestone (P14: not applicable).

## Owner actions added

Confirm brand/logo, font licences, dark-only acceptance, native Bangla review of the drafted
strings, and the full workplan text (see below).

## Known limitations

- `CM2.md` is not in the repository (GitHub `main` contains only `novacart.html`, and the chat
  attachment arrives as extracted text, not a file), so `WORKPLAN.md` remains an index. Byte-for-byte
  copy needs the original file; see `BLOCKERS.md` B-1.
- The gallery's evidence run uses a dedicated local production build
  (`npm run build:ui-evidence`) because the dev server's HMR socket fails in this sandbox, which
  stops React hydration. The normal production build keeps `/dev/ui` out (`404`).
- Bangla copy is machine-assisted and awaits native review.

## Next action

Phase 1: Docker PostgreSQL/Redis, NestJS API skeleton, Prisma 7, CI, and the architecture/threat
model/ERD documents required by the phase gate.
