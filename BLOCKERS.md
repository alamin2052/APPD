# BLOCKERS.md

| # | Blocker | Impact | Workaround / next step | Owner action |
|---|---|---|---|---|
| B-1 | The full master workplan text (`CM2.md`, 97,581 bytes) is not present in the repository; only an index is in `WORKPLAN.md`. | Functional phases must not start from memory or paraphrase. | Read the owner-supplied document before Phase 1 functional work; transfer it verbatim. | Supply/copy `CM2.md` to `WORKPLAN.md`. |
| B-2 | No Playwright browsers in this environment. | Baseline screenshots (UI-0) and axe/Playwright/keyboard evidence (UI-2, UI-8) cannot be produced. | `docs/ui/scripts/capture-baselines.mjs` is committed and reproducible; install with `npm i -D playwright && npx playwright install chromium`, then run it. | None — environment setup. |
| B-3 | No PostgreSQL/Redis/Docker confirmed at bootstrap time. | Phase 1 data layer and concurrency tests cannot run yet. | Verify Docker availability when Phase 1 infrastructure starts; if unavailable, record and continue with schema/ADR work. | None unless hosting decisions (D-7) are needed. |
| B-4 | Payment, courier, SMS and email providers are unselected (D-13, D-16). | Live integrations cannot exist. | Build adapter interfaces + sandbox/mock implementations with contract tests. | Provider selection and contracts. |

No blocker prevents the completed UI foundation work.
