# UI adoption plan

Approved visual direction: `UI_ADOPTION_DIRECTIVE.md`. Sample: `approved/novacart.html` (read-only).
Behaviour source of truth: `WORKPLAN.md`. Decision record: `DECISIONS.md` (UI-001 … UI-007).

## Milestones

| ID | Deliverable | Gate evidence |
|---|---|---|
| UI-0 | Sample in place, conformance matrix, ADR UI-001, adoption plan, baseline script | Files exist; matrix has a row per sample element. **Baselines not captured yet (no Playwright browser).** |
| UI-1 | Tokens, fonts, Bangla fallback, contrast fixes, tone map, performance budgets | `npm run verify:contrast` passes every pair; `/dev/ui` EN+BN specimen; no remote font URLs; tone-map test; ADR UI-005 budgets. |
| UI-2 | `packages/ui` + `/dev/ui` gallery | All states in EN+BN; axe clean; keyboard tests. Remaining components and Playwright evidence tracked in `TASKS.md`. |
| UI-3 | Storefront shell | 4 viewports; focus-not-obscured tests; no header CLS; fixtures labelled. |
| UI-4 | Admin shell | Role nav manifest honoured; no storefront link; table feature tests; fixture-backed widgets marked. |
| UI-5 | Storefront pages | Delivered with Phases 3/5/7/8/9; conformance checks per screen. |
| UI-6 | Admin pages | With Phase 2 and later; permission-denied states included. |
| UI-7 | Effects layer | Budgets met with effects on; verifiably off under reduced motion. |
| UI-8 | Hardening | Zero unresolved matrix rows; committed baselines; final report. |

## Conformance checks (directive section 9)

1. **Token assertions** — Playwright reads computed styles of button, card, input, tag, nav link,
   focus ring and heading; asserts token values including the corrected primary gradient.
2. **Review sheets** — `conformance/<screen>-sheet.png` pairs the sample baseline with the
   implementation at the same viewport, with a pass/fail checklist and intentional differences.
3. **Matrix row** updated in `UI_CONFORMANCE.md` with a reason for any adaptation.

## Automated suites

- Contrast of every token pair (done), tone-map exhaustiveness (done), money/date formatting EN/BN
  (money done, dates pending), EN/BN message-key parity (pending i18n catalogs).
- Lint: no raw hex (done via `scripts/check-raw-hex.mjs`), no `dangerouslySetInnerHTML` outside the
  sanitized CMS component (pending ESLint), no remote font URLs (pending ESLint).
- Visual regression of the new app with committed baselines (pending Playwright).
- E2E: add-to-cart animation does not block checkout; reduced motion has no animation; bottom nav
  does not cover focus; mega menu keyboard path; drawer focus trap; OTP identity dialog.

## Rules that apply from now on

- No new UI in the old workplan style; only `packages/ui` + tokens.
- Dark only; print outputs use the light print stylesheet.
- Effects are optional, gated and never meaningful.
- Bangla and English complete for every screen; Bangla copy awaits native review.
- A phase gate fails without UI conformance evidence.
