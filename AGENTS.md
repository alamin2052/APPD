# AGENTS.md — operating rules for this repository

This is the canonical rules file. `CLAUDE.md` points here. Read this, `PROGRESS.md`,
`TASKS.md` and `DECISIONS.md` at the start of every session, then `git status` / `git log`.

## Delivery contract (summary of ENV_AND_DELIVERY_CONTRACT.md, R1–R10)

The repository is the only source of truth; a chat attachment is never the only copy (R1).
`scripts/verify-sources` checks every checksum and is never edited to pass (R2). Long files are read
fully, in ranges, and recorded (R3). `scripts/doctor` writes CAP flags to `docs/ENV_STATUS.md` (R4);
a missing capability means `BLOCKED-ENV`, never a weakened requirement (R5), and real-database
evidence follows Docker → rootless → CI service containers (R6). `scripts/checkpoint` runs the
checks, commits, pushes and verifies the remote SHA (R7). A phase passes only through
`scripts/gate-check` with green remote CI (R8). `HANDOFF.md` is the fixed-shape resume file (R9);
every report starts with the honest status line (R10). Where the contract is stricter than Appendix
C, the contract wins; it never relaxes the Hard Stops or invariants.

## Source of truth

1. **WORKPLAN.md** — product and engineering source of truth (scope, rules, data, phases,
   security). It wins every functional conflict. The full workplan is the owner-supplied
   `CM2.md`; `WORKPLAN.md` currently holds the index and the scope lock (see `BLOCKERS.md`).
2. **docs/ui/UI_ADOPTION_DIRECTIVE.md** — approved visual direction. It supersedes workplan
   section 4.1 tokens and visual hints only. Read the sections you need; do not paste it around.
3. **docs/ui/approved/novacart.html** — read-only design sample. Never edit it, never copy its
   JavaScript or copy into production.

Scope lock: WORKPLAN section 2.2. No suppliers, procurement, warehouses, stock transfers,
inventory costing, ledgers/accounting, approval engines or enterprise employee admin.

## Autonomy

The owner is away. Do not ask for routine approval. Decide under the Decision Protocol
(WORKPLAN Appendix C / P2), research first (official docs), log the decision in `DECISIONS.md`
as `AUTO-DECIDED (provisional)` when owner input is still needed, and continue. Automatic phase
progression after a verified gate — never skip a gate.

**Hard Stops (P9):** never invent credentials, provider contracts, merchant eligibility, legal
text, prices, real business or customer data; never send real SMS/email, take real payments,
deploy to production, or touch production data. Use sandbox/mock adapters, log the owner action
in `OWNER_ACTIONS.md`, and continue unrelated work.

**P10 invariants:** never trust client prices/stock/status/permissions; enforce authorization on
the server; transactions + idempotency + state machines; no overselling; verify payments
server-to-server; never refund above captured; never weaken tests or security to pass a gate.

## UI rules (summary of the adoption directive)

- Precedence: workplan decides behaviour; the sample decides look and feel.
- Dark is the only theme. Tokens live in `packages/design-tokens` (CSS + TS). No raw hex in app
  code (enforced by `npm run verify:tokens`); no remote font requests; fonts are self-hosted.
- Import components from `packages/ui` only. New screens use the design system; no old-style UI.
- Every screen needs loading, empty, error, success and permission-denied states where relevant,
  EN and BN, WCAG 2.2 AA, and the approved radii/spacing/typography.
- Effects are progressive enhancement: off under reduced motion, Save-Data, hidden tab and
  off-screen; no meaning carried by motion; never animate the LCP element from opacity 0.
- Bangla: `:lang(bn)` resets tracking and line-height; Hind Siliguri is the fallback.
- Status colour comes from `statusTone(machine, status)` in `packages/contracts`; the label is
  always shown, colour is never the only signal.
- A phase only passes with the UI conformance gate: tokens match, axe clean, matrix row updated,
  Playwright evidence at 360/768/1280/1536 (storefront) and 768/1280/1536 (+360 for admin login
  and dashboard) in EN and BN.
- Full directive: `docs/ui/UI_ADOPTION_DIRECTIVE.md`. Conformance matrix:
  `docs/ui/UI_CONFORMANCE.md`.

## Commands

```bash
npm install          # npm workspaces; lockfile is authoritative
npm run dev          # storefront on 0.0.0.0:3000
npm run verify       # tokens + contrast + typecheck + tests + build
```

## Definition of done

Code reviewed; typecheck/lint/tests/build pass; migrations tested; authorization and validation
tested; states present; audit events right; no secrets; accessibility and responsiveness checked;
acceptance criteria met; `TASKS.md`, `PROGRESS.md`, `DECISIONS.md`, `CHANGELOG.md` updated.

## Repository map

```
apps/storefront        Next.js storefront (Phase 3 onwards); /dev/ui gallery (dev only)
apps/admin             admin panel (Phase 2, not created yet)
apps/api, apps/worker  NestJS API and worker (Phase 1/2, not created yet)
packages/design-tokens tokens, theme, print stylesheet, contrast script
packages/contracts     shared enums, tone map, labels
packages/ui            component library + ui.css
docs/ui                directive, approved sample, conformance, baseline script
docs/architecture      ADRs, diagrams (to be filled with Phase 1 deliverables)
```
