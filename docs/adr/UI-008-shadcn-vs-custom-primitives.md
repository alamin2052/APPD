# ADR UI-008 — shadcn/ui versus custom primitives

**Date:** 5 Dec 2026 · **Status:** AUTO-DECIDED (provisional) · **Owner review:** not required before
launch, but the decision is reversible at component level.

## Context

The workplan names "Tailwind CSS + shadcn/ui". The approved sample defines a specific visual
language: glass cards with 18 px radius, a purple gradient primary button, cyan/pink/mint accents,
Sora/Manrope typography, a 68 px translucent header and bespoke status tags. The directive requires
typed, accessible, tested components with per-state-machine tones, a dev gallery, and no new visual
language.

## Options considered

1. **shadcn/ui as the base.** Copy its generated components into `packages/ui`, keep Radix
   primitives, restyle every component to the sample. Pros: familiar API, Radix focus management
   and popovers, large community surface. Cons: every component still needs restyling to match the
   sample exactly, adds Radix packages for behaviour we do not yet need (Dialog/Drawer), and two
   sources of truth for tokens unless strictly themed. shadcn is copy-in (MIT), not a runtime
   dependency, so "using shadcn" mostly means "vendor its code".
2. **Custom primitives on semantic tokens (chosen).** One reviewed `ui.css` layer driven only by
   tokens, React components for behaviour, native `<dialog>` for modal/drawer semantics. Pros:
   exact visual match by construction; zero UI dependencies; one file to audit for raw colours;
   components shaped to our domain (StatusTag over contracts, Price over BDT Intl, OTP/PhoneInput
   for +880). Cons: we own focus management, keyboard patterns and future primitives; less
   ready-made coverage for combobox/popover/toast animations.
3. **Headless UI / Radix directly without shadcn.** Middle ground; still adds dependencies and
   restyling, and duplicates what native elements already give us for the current scope.

## Decision

Build the design system as custom, token-driven React primitives in `packages/ui`. Tailwind v4
remains the layout/utility layer and maps the same tokens through `@theme`. Modals use the native
`<dialog>` element, which supplies a real focus trap, Esc handling, top-layer stacking and
background inertness without a dependency (verified by the gallery keyboard suite: focus moves
inside, stays trapped across 12 tabs, Esc closes).

shadcn/ui is **not** copied in. If a later admin need genuinely benefits from a shadcn primitive
(command palette, combobox, date picker), it may be copied into `packages/ui` and restyled with the
same tokens; that is an additive change, not a re-platforming, and requires no ADR change.

## Consequences

- Every primitive ships with keyboard and axe evidence in the gallery (see
  `docs/ui/conformance/gallery-report.json`).
- We must implement future complex widgets ourselves or vendor them deliberately; additions are
  reviewed for token compliance and accessibility.
- No Radix/Headless dependency in the storefront bundle keeps the JS budget (ADR UI-005) easier to
  meet.
- Reversal cost is low: components are isolated in `packages/ui` and expose plain props.
