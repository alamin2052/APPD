# CHANGELOG.md

## [0.2.0] — 5 Dec 2026 (Phase 1 kickoff)

### Added

- Docker Compose for PostgreSQL 17 and Redis 7 with healthchecks, and a `.env.example` documenting
  every variable without real secrets.
- NestJS 11 API skeleton (`apps/api`) with `GET /api/health`, explicit CORS and a graceful shutdown;
  compiled with `tsc`, verified at runtime returning `200`.
- Architecture documents: system context, container/module map, draft ERD, first-pass threat model,
  and order, payment and stock-reservation workflows.
- CI workflow (secret scan, token policy, contrast, typecheck, tests, storefront and API builds) and
  a dependency-free `scripts/secret-scan.mjs`.
- Playwright reproducibility: `scripts/setup-playwright.sh` and `scripts/pw-env.sh`, plus a font
  bundle, so the evidence suites run in a non-root sandbox.
- UI evidence: `docs/ui/scripts/verify-gallery.mjs` (axe + keyboard), 4 screenshots, a JSON report,
  136 sample baselines and their font manifest.

### Changed

- Gallery is available in an explicit evidence build (`npm run build:ui-evidence`) and remains
  404 in normal production builds.
- Table wrapper is a focusable labelled region; chip counts no longer reduce contrast.

## [0.1.0] — 5 Dec 2026

### Added

- Monorepo (npm workspaces): `apps/storefront`, `packages/design-tokens`, `packages/contracts`,
  `packages/ui`.
- Approved UI adoption: sample copied read-only to `docs/ui/approved/novacart.html`; conformance
  matrix and adoption plan; baseline capture script.
- Design tokens: semantic colours (with AA contrast correction), gradients, radii, rhythm, type
  scale, motion, print stylesheet, Tailwind theme mapping, contrast verification script.
- Self-hosted Sora, Manrope and Hind Siliguri; `:lang(bn)` typography rules.
- Shared contracts: order/payment/shipment/return/refund status enums, per-machine tone map,
  EN/BN labels, money formatter, with tests.
- `packages/ui`: 25 primitives (buttons, cards, tags, status tags, fields, phone/OTP, chips, tabs,
  table, pagination, steps, meter, alerts, toast queue, skeleton, empty/error/permission states,
  dialog/drawer/confirm, product art, price, stat, breadcrumb, accordion).
- Storefront app: Next.js 16 scaffold with tokenized home and dev-only `/dev/ui` gallery.
- Governance documents: `AGENTS.md`, `CLAUDE.md`, `WORKPLAN.md` (index), `DECISIONS.md`,
  `TASKS.md`, `PROGRESS.md`, `OWNER_ACTIONS.md`, `BLOCKERS.md`, `SECURITY.md`, `CONTRIBUTING.md`,
  `README.md`.
