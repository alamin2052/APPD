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

## Repository

- [ ] Copy the full master workplan (`CM2.md`) into `WORKPLAN.md` verbatim (see `BLOCKERS.md`).
- [ ] Review provisional decisions in `DECISIONS.md` (marked AUTO-DECIDED).
