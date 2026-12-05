# DECISIONS.md

Format: ID · date · status · decision · rationale · reversal cost.
Status values: `OWNER-APPROVED`, `AUTO-DECIDED (provisional)`, `CONFIRMED`.

---

## ADR UI-001 — Owner-approved UI supersedes workplan 4.1 visual tokens

**Date:** 5 Dec 2026 · **Status:** OWNER-APPROVED

The approved sample (`docs/ui/approved/novacart.html`) and the adoption directive define the
visual language for both apps: colours, typography, shape, rhythm, motion and component states.
Workplan section 4.1 visual tokens are superseded; workplan behaviour, scope and security win every
functional conflict. Sample JavaScript and sample copy are reference only, never production code.
The sample is read-only and hash-routed; production uses real routes.

Recorded `[v3]` note required under workplan 4.1 when the full workplan text is restored.

---

## ADR UI-002 — Contrast correction of the primary gradient

**Date:** 5 Dec 2026 · **Status:** OWNER-APPROVED (directive 3.5 item 1)

Measured with `packages/design-tokens/scripts/verify-contrast.mjs`:

| Original | White text | Replacement | White text |
|---|---|---|---|
| `#8b6cff` | 3.69:1 (fails AA) | `#7a5cf0` | **4.55:1** |
| `#c154e8` | 3.68:1 (fails AA) | `#a844cc` | **4.81:1** |

The gradient keeps its hue and direction; stops are darkened just enough. All other sample colours
pass against `#0b0720` (mint 13.64, cyan 12.49, pink 7.34, amber 12.82, red 8.35, muted 8.39, ink
17.17). Amber `#ffc933` is the new `--color-warning`. `--color-border` (`#ffffff1f`) is decorative,
not a lone information boundary; `--color-border-strong` is used where a boundary conveys state.

---

## ADR UI-003 — Dark-only theme

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

Both web apps ship dark only, as approved. No light theme or toggle is built. Printable documents,
invoices, receipts and credit notes use the light print stylesheet
(`packages/design-tokens/src/print.css`); transactional email uses light inline-styled templates.
Owner confirmation logged in `OWNER_ACTIONS.md`.

---

## ADR UI-004 — Self-hosted fonts and Bangla fallback

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

- Display: **Sora** (variable, 600–800 use), body: **Manrope** (variable, 400–800), self-hosted via
  `@fontsource-variable/*` packages, bundled by Next.js. No runtime request to Google Fonts.
- Bangla fallback: **Hind Siliguri** (400/600), self-hosted via `@fontsource/hind-siliguri`.
- Licences: Sora, Manrope and Hind Siliguri are SIL Open Font License 1.1. Confirm with the owner
  (logged) before launch.
- `:lang(bn)` removes negative tracking, raises heading line-height to 1.3 and body to 1.7.
- Alternative considered: Noto Sans Bengali (larger file, similar coverage). Hind Siliguri chosen
  for its Bangla-first metrics and lighter payload; swapping it is a token-level change.

---

## ADR UI-005 — Performance budgets

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

Measured on mobile (Moto G-class, 4G ~9 Mbps, 4× CPU throttle), production build:

| Metric | Budget |
|---|---|
| LCP | ≤ 2.5 s |
| CLS | ≤ 0.02 |
| INP | ≤ 200 ms |
| Initial route JS (storefront, gzip) | ≤ 170 KB |
| Initial route JS (admin, gzip) | ≤ 220 KB |
| Hero image (AVIF/WebP, mobile) | ≤ 180 KB |
| Font payload (latin subset, both faces) | ≤ 90 KB |
| Third-party scripts before consent | 0 |

If an effect breaks a budget, degrade the effect — never the budget. Effects are off under
`prefers-reduced-motion`, Save-Data, hidden tabs, off-screen, and on coarse pointers for tilt.

---

## ADR UI-006 — Container widths

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

Content container `1160px`; listing pages (5-column grid) and admin tables may widen to `1440px`.
Header height fixed at `68px`.

---

## ADR UI-007 — Status tones are per state machine

**Date:** 5 Dec 2026 · **Status:** OWNER-APPROVED (directive 3.3)

`statusTone(machine, status)` in `packages/contracts/src/status.ts` is keyed by machine, typed as a
`Record<Enum, Tone>`, and covered by a test that iterates every enum. Adding a status without a tone
fails typecheck and tests. Labels always render; colour is never the only signal.

---

## ADR STACK-001 — npm workspaces as the package manager

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

The environment ships npm 11 and Node 24.22.1; pnpm is not installed. The workplan permits
"pnpm or npm". npm workspaces avoid an extra global install and keep the lockfile reproducible.
Package layout follows workplan section 3.1 (`apps/*`, `packages/*`).

Reversal: `corepack enable pnpm` + workspace protocol rewrite; low cost if needed.

---

## ADR STACK-002 — Verified runtime versions

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

Verified in this environment at bootstrap: Node.js **24.22.1**, npm **11.19.1**, git **2.43.0**.
Next.js **16.x**, React **19.2**, TypeScript **5.9**, Tailwind **4.1**. Exact resolved versions are
in `package-lock.json`. Next.js 16 requires Node ≥ 20.9 and async request APIs (`params`,
`cookies()`, `headers()`), which all later server code must follow.

PostgreSQL, Redis, Prisma 7 and NestJS are introduced in Phase 1 with the API; versions recorded then,
after verifying managed-host support (D-7).

---

## ADR STACK-003 — Component styling: token-driven CSS layer + Tailwind for layout

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

The approved design's shapes, gradients and glass effects are more specific than shadcn defaults.
`packages/ui/src/ui.css` implements component primitives in one reviewed layer that reads only
semantic tokens; Tailwind v4 remains the layout and utility layer, with the tokens mapped into
`@theme` (`packages/design-tokens/src/theme.css`). Dialogs and drawers use the native `<dialog>`
element (real focus trap, Esc, inert background, no dependency) instead of Radix. shadcn/ui
components may still be copied in where they fit; no new visual language is introduced.

Rationale: fewer dependencies, no styling drift between utility soup and design spec, one file to
audit for raw colours. Reversal: convert the layer to Tailwind utilities; mechanical.

---

## ADR BRAND-001 — "Novacart" is a seeded placeholder

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

The store name comes from Settings → Branding and is never hard-coded in components. "Novacart" is
the seeded default from the sample. The real brand name, logo and domain await the owner
(`OWNER_ACTIONS.md`).

---

## ADR STACK-004 — API skeleton and health endpoint

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

NestJS 11 with `reflect-metadata`, CommonJS output, `tsc` build (no CLI wrapper yet). Root module
imports `HealthModule` only; `GET /api/health` returns `{status, service, version, timestamp}` and
nothing internal. CORS is an explicit two-origin allowlist with credentials; the global prefix is
`/api`. Verified at runtime: `200` with the expected JSON. No business modules exist yet.

## ADR STACK-005 — Verification tooling in a non-root sandbox

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional)

The sandbox has no root, no system fonts, no Docker and no browser libraries. To keep verification
honest rather than skipped:

- Chromium libraries are extracted from Ubuntu 24.04 `.deb` files into `~/.pwlibs` by
  `scripts/setup-playwright.sh`; `scripts/pw-env.sh` exports `LD_LIBRARY_PATH`,
  `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` and `FONTCONFIG_FILE`.
- DejaVu fonts come from the official upstream release into `~/.local/share/fonts`; the sample's
  Sora/Manrope are injected from the self-hosted `@fontsource` files during capture only.
- `gitleaks` is unavailable, so `scripts/secret-scan.mjs` provides a dependency-free deterministic
  scan (private keys, cloud tokens, JWTs, assigned secrets) over tracked and untracked files. CI
  runs it. Add gitleaks when the runner supports it without weakening this gate.
- The dev server cannot hydrate client components in this sandbox (HMR socket rejected). UI evidence
  therefore runs against `npm run build:ui-evidence` + `next start`, while the normal production
  build keeps `/dev/ui` returning 404. Recorded in `BLOCKERS.md` B-5.

## Open decisions inherited from the workplan

D-1 … D-19 (stock reservation point, single pool, cancellation rights, returns, refunds, currencies,
hosting region, tax/VAT, verified-session lifetime, COD policy, email mandatory, review policy,
gateways/couriers, retention, RPO/RTO, SMS/email providers, maps, legal identity, catalog data).
Each is resolved with a configurable default at the phase that needs it and logged here as
`AUTO-DECIDED (provisional)` plus an `OWNER_ACTIONS.md` entry where real-world facts are required.
