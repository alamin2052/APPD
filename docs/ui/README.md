# UI documentation

| File | Purpose |
|---|---|
| `approved/novacart.html` | Owner-approved UI sample. **Read-only.** Never edit. |
| `baseline/` | 136 screenshots of the sample (17 routes × 4 viewports × normal + reduced motion), plus `_manifest.json` recording the fonts actually rendered. Reproduce with `bash scripts/setup-playwright.sh && source scripts/pw-env.sh && node docs/ui/scripts/capture-baselines.mjs`. |
| `conformance/` | `gallery-*.png` screenshots and `gallery-report.json` from `verify-gallery.mjs` (axe + keyboard, EN/BN, 360/1280). |
| `UI_CONFORMANCE.md` | One row per sample route/component/effect: adopted / adapted / removed / new. |
| `UI_ADOPTION_PLAN.md` | Milestones UI-0 to UI-8 and how each is verified. |
| `conformance/` | Review sheets and Playwright evidence produced per milestone. |

Token and component sources:

- `packages/design-tokens` — CSS variables, Tailwind theme mapping, print stylesheet, contrast script.
- `packages/ui` — components, `ui.css` component layer, dev gallery at `/dev/ui`.
