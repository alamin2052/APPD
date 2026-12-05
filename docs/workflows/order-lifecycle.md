# Order lifecycle

Statuses are the `OrderStatus` enum in `packages/contracts/src/status.ts`; the API is the only
writer. Customer-visible label and tone come from the same module.

```mermaid
stateDiagram-v2
  [*] --> AWAITING_PAYMENT: online payment chosen
  [*] --> PLACED: COD / payment already verified
  AWAITING_PAYMENT --> PLACED: payment verified server-to-server
  AWAITING_PAYMENT --> CANCELLED: attempt expired / abandoned
  PLACED --> CONFIRMED: staff confirm
  PLACED --> CANCELLED: staff cancel (D-3)
  CONFIRMED --> PROCESSING
  PROCESSING --> PACKED
  PACKED --> SHIPPED: courier pickup recorded
  SHIPPED --> DELIVERED: courier verified event or staff record
  SHIPPED --> DELIVERY_FAILED
  DELIVERY_FAILED --> SHIPPED: reattempt
  DELIVERY_FAILED --> CANCELLED: returned to seller and closed
  DELIVERED --> [*]
  CANCELLED --> [*]
```

## Rules

- Stock: reserved at order creation, released on cancel/expiry, deducted on shipment (D-1), restored
  after an approved return is inspected.
- Transitions are guarded: a transition not listed here is rejected by the API even for Super Admin.
- Every transition writes an audit event with actor, from/to, reason and reference.
- Online payments are never marked paid manually; COD collection is a recorded action.
- Cancellation rights and cut-off status: D-3 (provisional: admin until shipped, customer request
  before processing).
- Notifications (SMS/email) are queued through the outbox after the state change commits.

## Failure handling

If a courier or notification provider fails, the order state does not roll back; the event stays in
the outbox with retries and a dead-letter record. Reconciliation jobs compare payment state daily.
