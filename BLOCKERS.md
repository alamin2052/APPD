# BLOCKERS.md

| # | Blocker | Impact | Workaround / next step | Owner action |
|---|---|---|---|---|
| B-1 | The full master workplan text (`CM2.md`, 97,581 bytes) is not present in the repository; only an index is in `WORKPLAN.md`. | Functional phases must not start from memory or paraphrase. | Read the owner-supplied document before Phase 1 functional work; transfer it verbatim. | Supply/copy `CM2.md` to `WORKPLAN.md`. |
| B-2 | ~~No Playwright browsers~~ **RESOLVED.** Chromium runs via `scripts/setup-playwright.sh` (extracts Debian libs to `~/.pwlibs`, no root) plus a local font bundle; 136 baselines and the gallery evidence suite pass. | — | Reproduce with `bash scripts/setup-playwright.sh`, then `source scripts/pw-env.sh`. | None. |
| B-3 | **Docker is not installed** in this sandbox (`docker: command not found`). PostgreSQL 17 and Redis cannot be started here. | Prisma migrations, real-database tests and the concurrency harness cannot run; Phase 1 data layer and Phase 4 oversell tests are limited to schema/design work. | `docker-compose.yml` is ready; provide Docker or a PostgreSQL 17 `DATABASE_URL` (local or managed) and migrations can run immediately. | None unless hosting decisions (D-7) are needed. |
| B-5 | Dev-server React hydration fails in this sandbox: the HMR WebSocket handshake is rejected, and no client component hydrates even on a minimal page. Production builds hydrate normally. | Interactive checks cannot use `next dev`; the Browser panel preview is visually correct but not interactive here. | Evidence runs use `npm run build:ui-evidence` + `next start` on port 3002 (gallery only). Do not treat dev-mode screenshots as interaction tests. | None — environment-specific. |
| B-4 | Payment, courier, SMS and email providers are unselected (D-13, D-16). | Live integrations cannot exist. | Build adapter interfaces + sandbox/mock implementations with contract tests. | Provider selection and contracts. |

No blocker prevents the completed UI foundation work.
