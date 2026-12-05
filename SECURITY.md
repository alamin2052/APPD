# Security policy and engineering rules

This project handles customer contact data, addresses, order and payment records. Treat every
endpoint as hostile input.

## Invariants (workplan P10)

- Never trust client-submitted price, discount, stock, role, permission, payment status, refund
  amount or order status. Recompute on the server.
- Enforce authorization server-side; deny by default. UI hiding is convenience only.
- Transactions + idempotency keys + explicit state machines for order, payment, refund, shipment,
  return and stock reservation.
- Prevent overselling with atomic conditional updates and real PostgreSQL concurrency tests.
- Verify payments server-to-server before changing state; browser redirects are hints.
- Never refund more than captured; refund actions are authorized, recorded and audited.
- OTP, order lookup, wishlist, returns, inquiries and staff endpoints must resist enumeration,
  brute force, IDOR and privilege escalation. Composite throttling and generic responses.
- No secrets or personal data in source, logs, prompts, screenshots, fixtures, client bundles or
  committed env files. Only `.env.example` is committed.
- Uploads: validate type and size, strip metadata, store privately, serve through signed URLs.

## Reporting

Security issues are not filed as public GitHub issues. Report privately to the repository owner.
This is a development-stage project; no production deployment exists.

## Current state

No API, authentication or data layer exists yet. The foundation work in this repository is static
UI and shared types; there are no secrets, no credentials and no production data.
