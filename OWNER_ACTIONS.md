# OWNER_ACTIONS.md

Things only the owner can do. The build continues with safe defaults meanwhile.

## Brand and content

- [ ] Confirm the real store name and provide a logo (components read Settings → Branding; the
      seeded name "Novacart" is a placeholder).
- [ ] Provide legal/policy page text (privacy, terms, return/refund, shipping, cookie, payment).
      Placeholders are clearly labelled and are **not** legal advice.
- [ ] Confirm that a dark-only UI is acceptable for both apps (ADR UI-003).
- [ ] Provide product photography; the illustrated SVG tiles are placeholders only.
- [ ] Confirm font licences (Sora, Manrope, Hind Siliguri are OFL 1.1) and approve the Bangla face.
- [ ] Native review of all Bangla copy. Drafted Bangla strings are machine-assisted and not reviewed.

## Business facts (Hard Stops — not invented)

- [ ] Business legal identity: DBID/BIN, trade licence, registered address, contact numbers.
- [ ] Payment gateway and courier accounts, contracts, sandbox credentials.
- [ ] SMS sender ID, email sending domain and provider accounts.
- [ ] Tax/VAT registration and invoice requirements; COD policy and caps; return/refund rules and
      windows; retention periods and data-subject process; RPO/RTO.
- [ ] Hosting region/provider and budget (PostgreSQL 17/18 support).
- [ ] Catalog and opening stock data format and source.

## Repository and environment

- [ ] Provide the original `CM2.md` file inside the repository (the GitHub repo contains only
      `novacart.html`, and the chat attachment is extracted text, not a file). `WORKPLAN.md` holds an
      index until then; a byte-for-byte copy needs the source file (`BLOCKERS.md` B-1).
- [ ] Provide Docker or a PostgreSQL 17 `DATABASE_URL` so Prisma migrations and real-database
      concurrency tests can run (B-3).
- [ ] Review provisional decisions in `DECISIONS.md` (marked AUTO-DECIDED).

## Push (R7)

- [ ] The sandbox has no push credential. Push the branch or apply `handoff/2026-12-05-b08c18a.bundle`
      (`git bundle verify` then `git fetch handoff/2026-12-05-b08c18a.bundle`). Commit `b08c18af762a3e85c739caa8882d279dbb97265f` holds the checkpoint.
