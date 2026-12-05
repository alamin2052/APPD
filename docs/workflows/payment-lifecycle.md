# Payment lifecycle

Providers are adapters behind one interface; no provider is selected yet (D-13). Until then the
only implementation is a sandbox/mock adapter (verification tier T1, P14). BDT is the charge
currency; other display currencies are estimates only.

## Attempt state machine

`INITIATED → PENDING → SUCCEEDED | FAILED | CANCELLED | EXPIRED`, plus
`REQUIRES_RECONCILIATION` when the provider's answer is unknown or contradictory.

## Rules

- One active attempt per order: a second initiation while an attempt is `INITIATED` or `PENDING` is
  rejected with `409 PAYMENT_IN_PROGRESS` (no double charge).
- Every initiation carries an idempotency key derived from the order and attempt; retries reuse it.
- A browser redirect back from the provider is a **hint**, never proof. The API verifies the payment
  server-to-server (signature + amount + currency + order reference) before moving the order to
  `PLACED`.
- Webhooks: verify signature, reject timestamps outside the replay window, deduplicate by provider
  event id, and apply the transition idempotently.
- Unknown outcome: mark `REQUIRES_RECONCILIATION`, keep the order in `AWAITING_PAYMENT`, and let the
  reconciliation job resolve it. Never retry a charge while an attempt is unresolved.
- Failed attempts keep the checkout data; the customer can retry from the payment step.
- Refunds reference a succeeded attempt and never exceed the captured amount; COD refunds are manual
  payouts with two-person verification above the threshold (D-5).
- Card data never touches our client or servers; only provider tokens/references are stored.

## Evidence required before Phase 6 passes

Contract tests for success, failure, timeout, replay, out-of-order webhooks and duplicate initiation
against the mock adapter; then the same journeys in the provider sandbox once the owner supplies
credentials (T2).
