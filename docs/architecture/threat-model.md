# Threat model (Phase 1 first pass)

Assets: customer phone/address data, order and payment records, staff credentials and sessions,
product media, coupons, audit history.

## STRIDE summary

| Surface | Threat | Control |
|---|---|---|
| Order lookup `/track` | Enumeration of order numbers | Random public number + phone OTP; generic responses; per-IP and per-phone throttling |
| Wishlist / returns | IDOR, enumeration | HttpOnly verified-session cookie (short TTL, ADR pending D-9); server-side ownership check |
| OTP endpoints | Brute force, SMS cost abuse | Hashed OTP, attempt caps, resend backoff, daily cost cap, generic errors |
| Checkout | Client-supplied price/stock/fee | Server recomputes from catalog, zone and coupon; ignores client totals |
| Payments | Forged success, replay, duplicate charge | Verify-first server-to-server; signed webhooks with replay window; idempotency key; single active attempt |
| Refunds | Over-refund, privilege abuse | Amount ceiling vs captured, permission + audit, row lock, two-person check above threshold |
| Stock | Overselling under concurrency | Atomic conditional update / row lock, reservation rows with expiry, real-PostgreSQL concurrency tests |
| Admin auth | Credential stuffing, session theft | Argon2id hashes, rate limits, lockout, 2FA for privileged roles, HttpOnly Secure SameSite cookies, revocation |
| Admin authorization | Privilege escalation via direct API | Backend permission checks on every route; UI hiding is cosmetic |
| File uploads | Malicious media, XSS via SVG | Type/size validation, metadata stripping, private bucket, signed URLs, `Content-Disposition` |
| Content/CMS | Stored XSS | Sanitized rich text in one audited component; no `dangerouslySetInnerHTML` elsewhere |
| Webhooks | Spoofing, replay, out-of-order | Signature verification, timestamp window, event id dedupe, state machine guards |
| Logs | PII/secret leakage | Structured redaction; never log OTPs, cookies, card data or full phone numbers |
| Dependencies | Supply chain | Lockfile, pinned versions, audit, review of new packages, no remote scripts (P13) |

## Abuse cases to test

- Two concurrent checkouts for the last unit: exactly one succeeds.
- Replaying a payment webhook does not double-credit or double-ship.
- A staff member without `refund` calling the API directly is denied.
- Order lookup without OTP returns nothing about existence.
- Expired verified session cannot read wishlist or orders.
- Foreign `Origin` mutation requests are rejected (CSRF).

## Open risks

Payment/courier/SMS providers unresolved (D-13, D-16); legal retention and data-subject process
(D-14); hosting region and data residency (D-7). All are owner inputs, tracked in `OWNER_ACTIONS.md`.
