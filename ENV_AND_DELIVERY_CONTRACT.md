# Environment and Delivery Contract

**Status:** owner-approved addendum to the Master Workplan, Appendix C. Version 1, 5 Dec 2026.
**Rule of precedence:** where this contract is stricter than Appendix C, this contract wins. It never relaxes Appendix C, the Hard Stops (P9) or the invariants (P10).
**Purpose:** remove the *causes* of failures seen in earlier sessions so they cannot repeat, whichever model or sandbox is running.

## 1. Failures this contract prevents

| # | Failure seen | Cause | Rules that prevent it |
|---|---|---|---|
| F1 | Commits existed only inside a disposable sandbox, unpushed | No checkpoint-and-push discipline | R7 |
| F2 | No Docker, so real-database tests could not run and Phase 1 could not pass | Work started without checking the environment | R4, R5, R6 |
| F3 | The workplan file was not in the repo; the agent could only retype it | Source files lived only in chat | R1, R2 |
| F4 | Long files were read through a truncated view | No rule against partial reading | R3 |
| F5 | Risk of a phase being declared passed on self-reported evidence | Gate checked only by the agent | R8 |
| F6 | Each new model or session started from scratch | No single resume file | R9 |

## 2. Rules

### R1. The repository is the only source of truth

These files must be committed in the repo. A chat attachment is a convenience copy and is never the only copy.

| File in repo | Origin |
|---|---|
| `WORKPLAN.md` | the owner's `CM2.md`, copied unchanged |
| `docs/ui/approved/novacart.html` | the approved UI sample, read-only |
| `docs/ui/UI_ADOPTION_DIRECTIVE.md` | the UI directive (v1.1) |
| `ENV_AND_DELIVERY_CONTRACT.md` | this file |
| `docs/SOURCES.sha256` | owner-supplied checksums (Section 4) |

If a required file is missing, log it in `BLOCKERS.md`, continue unrelated work, and **never retype or reconstruct it from memory**.

### R2. Source integrity

`scripts/verify-sources` checks every file listed in `docs/SOURCES.sha256` by SHA-256 and byte length. It runs at session start, after every handoff, and before every gate. The agent never regenerates, edits or "fixes" a checksum to make a mismatch pass. A mismatch is a BLOCKER, reported with the file name and both values.

### R3. Complete reading

Any file longer than a viewer or tool shows in one piece is read in **line ranges until the last line**. Record "read N of N lines" per source file in `PROGRESS.md`. Summarizing, planning or applying rules from a truncated view is forbidden. For `WORKPLAN.md`, record which of Parts I to XII and Appendices A to C were read in full.

### R4. Environment doctor

`scripts/doctor` runs at session start, after every handoff, and before every gate. Write it as dependency-free Node.js so it runs on Windows, Linux and macOS. It checks and records in `docs/ENV_STATUS.md` (date, versions, PASS or FAIL for each):

| Capability flag | Check |
|---|---|
| `CAP_PUSH` | remote exists and an authenticated push of the working branch is possible (`git push --dry-run`) |
| `CAP_DOCKER` | Docker daemon reachable |
| `CAP_DB` | PostgreSQL 17 or newer reachable with the project credentials |
| `CAP_REDIS` | Redis reachable |
| `CAP_BROWSER` | Playwright Chromium launches and renders a page |
| `CAP_NODE` | Node and package-manager versions match `DECISIONS.md` |

### R5. Capability-aware work

Every task in `TASKS.md` lists the capabilities it needs. If one is missing:
- Mark the task `BLOCKED-ENV` with the missing flag.
- Do only capability-independent work meanwhile. Mocks and adapters are allowed (P14, tier T1).
- **Never** mark a gate, a verification tier, or a phase as passed on the strength of mocks where real evidence is required.
- **Never** remove, weaken or skip a requirement to fit the environment (for example deleting the Docker setup, skipping real-database tests, or editing CI to pass).

### R6. Real-database fallback ladder

A phase that needs real PostgreSQL or Redis evidence (stock reservation, concurrency, migrations) uses the first option that works, in this order:
1. Docker Compose from the repo.
2. Rootless PostgreSQL 17+ and Redis binaries, installed under the user's home directory, following workplan 9.8 (publisher and repository check, exact pinned versions, minimum release age, install scripts reviewed). Record the choice in `DECISIONS.md`.
3. CI service containers on the remote (for example GitHub Actions). The gate evidence is then the CI run on the pushed commit.

In-memory or mocked databases never count as evidence for these requirements.

### R7. Checkpoint means commit, push and verify

`scripts/checkpoint` runs: secret scan, the checks that apply, commit, push to the working branch, and verification that the remote SHA equals the local SHA. It then updates `PROGRESS.md` and `HANDOFF.md`.

- Run it after every task and before ending any session. Never push to `main`; never force-push (P9).
- Push uses the credential supplied by the owner in the platform's secret store. The agent never creates, prints, stores or commits a token (P13).
- If `CAP_PUSH` fails: create `git bundle create handoff/<date>-<sha>.bundle --all` (in the platform's downloadable output folder if there is one), add an entry to `OWNER_ACTIONS.md`, and continue for **at most two more tasks**. Then stop and report.

### R8. Independent verification

The remote CI result is the source of truth for "green". A phase may be recorded as passed only when `scripts/gate-check` confirms all of the following:
- every evidence file listed in `docs/gates/phase-N.json` exists;
- CI is green on the pushed commit (requires `CAP_PUSH`);
- no task of the phase is `BLOCKED-ENV`;
- the UI conformance item from the UI directive is satisfied for the phase.

Editing `gate-check`, the gate files or CI to relax them is forbidden (P10). The P4 supervisor owns `gate-check` and reviews every gate change.

### R9. Handoff file

`HANDOFF.md` is rewritten at every checkpoint, in this fixed shape:

```
Date / model / session id
Current phase and milestone
Last pushed SHA (or "none") and branch
Environment: CAP flags summary from docs/ENV_STATUS.md
Task in progress and the exact next command
Blockers and pending owner actions (ids)
Files read in full (R3) and checksum status (R2)
```

A new model or session does exactly this before anything else: read `HANDOFF.md`, run `scripts/verify-sources`, run `scripts/doctor`, then continue.

### R10. Honest status line

Every report and every final message starts with one line:

`Environment: <flags> | Pushed: <sha or none> | Gate: <passed or not passed, with the reason>`

Never write "complete", "passed" or "production-ready" without evidence for that exact claim (P12).

## 3. First tasks for the agent (before further feature work)

1. Read this file in full. Add a summary of at most 10 lines to `AGENTS.md`.
2. Create `scripts/verify-sources`, `scripts/doctor`, `scripts/checkpoint`, `scripts/gate-check` (Node.js, no dependencies), and `docs/gates/phase-1.json`.
3. Add `.devcontainer/devcontainer.json` (Node, Docker-in-Docker where supported, PostgreSQL 17 and Redis through the repo's compose file) so any compatible environment starts correctly.
4. Add a CI job that runs `verify-sources`, the secret scan, and the real-database test suite with service containers.
5. Run `scripts/doctor`, write `docs/ENV_STATUS.md`, mark affected tasks `BLOCKED-ENV`, then run `scripts/checkpoint`.

## 4. `docs/SOURCES.sha256` (owner-supplied; the agent must not change it)

```
46f75a4f0f86d22560d05b83c225633c400cfed83d23364d26b6fffefe828efb  97581  WORKPLAN.md
5a48a46348a47d9ef5d8eb361732c78e174bb51d23c3e0a80232f0e4167abcde  51295  docs/ui/approved/novacart.html
aeb4071e4e39e4ce24d990df50a384ec3de30eaf57a73daadf038b27b0708cb4  35168  docs/ui/UI_ADOPTION_DIRECTIVE.md
```

Format: SHA-256, byte length, path. If the owner later changes one of these documents, the owner replaces the line.

## 5. Owner one-time setup (the part no agent can do for you)

1. **Repository:** use one private GitHub repository. From your PC, commit the five files in Section R1 at the paths shown (copy `CM2.md` to `WORKPLAN.md` without opening and re-saving it in an editor).
2. **Credential:** create a fine-grained token limited to this single repository (contents: read and write). Put it in the platform's secret or credential setting, never in chat or files.
3. **Branch protection on `main`:** no direct pushes, require the CI check. The agent works on branches.
4. **Runtime:** use an environment with Docker for the real-database phases: your own PC with Docker Desktop, or a Codespace-style environment that supports Docker (usually via the devcontainer). A cloud sandbox without Docker is fine for UI and non-database work only; its database evidence must come from CI (R6, option 3).
5. **Check occasionally:** the repository's latest commit equals the SHA in `HANDOFF.md`, and the CI badge is green.
