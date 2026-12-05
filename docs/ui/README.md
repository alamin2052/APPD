# UI documentation

| File | Purpose |
|---|---|
| `approved/novacart.html` | Owner-approved UI sample. **Read-only.** Never edit. |
| `baseline/` | Screenshots of the sample, captured by `scripts/capture-baselines.mjs` (normal + reduced motion, 4 viewports). Currently **not captured** — see `BLOCKERS.md`. |
| `UI_CONFORMANCE.md` | One row per sample route/component/effect: adopted / adapted / removed / new. |
| `UI_ADOPTION_PLAN.md` | Milestones UI-0 to UI-8 and how each is verified. |
| `conformance/` | Review sheets and Playwright evidence produced per milestone. |

Token and component sources:

- `packages/design-tokens` — CSS variables, Tailwind theme mapping, print stylesheet, contrast script.
- `packages/ui` — components, `ui.css` component layer, dev gallery at `/dev/ui`.
