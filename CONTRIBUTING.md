# Contributing

## Setup

```bash
npm install        # Node >= 20.9 (verified on 24.22.1)
npm run dev        # http://localhost:3000, gallery at /dev/ui
```

## Checks before a commit

```bash
npm run verify     # tokens + contrast + typecheck + tests + build
```

Do not weaken, skip or suppress a failing check to make it pass. If a check cannot run in the
environment, record that in `PROGRESS.md` / `BLOCKERS.md` instead of claiming it passed.

## Conventions

- Read `AGENTS.md` first. UI changes must use `packages/ui` components and semantic tokens; raw hex
  in app code fails `npm run verify:tokens`.
- TypeScript strict; no `any` unless justified in a comment.
- Every new status value needs a tone in `packages/contracts` and a label in EN and BN.
- Every new screen needs loading, empty, error, success and permission-denied states as relevant,
  keyboard access, visible focus, and EN/BN copy.
- Commits: imperative subject, one concern per commit. Update `TASKS.md`, `PROGRESS.md`,
  `DECISIONS.md` (if a decision was made) and `CHANGELOG.md`.
- Never commit secrets, `.env` files, tokens or customer data.
