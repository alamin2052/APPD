# CHANGELOG.md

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
