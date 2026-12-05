# Stock reservation and oversell prevention

One stock pool per variant (D-2 provisional: single pool; multi-location is a scope change).

```
available = on_hand - reserved        (CHECK available >= 0)
```

## Reservation flow

1. At order creation, inside one transaction:
   - `UPDATE stock_item SET reserved = reserved + $qty WHERE variant_id = $id AND on_hand - reserved >= $qty RETURNING id`
   - Zero rows affected → `409 INSUFFICIENT_STOCK`, checkout stays on the review step with inline
     messages; nothing else is written.
2. Reservation row records `order_id`, `variant_id`, `qty`, `expires_at`, `released_at`.
3. On payment success, the reservation is confirmed (kept) and the order moves to `PLACED`.
4. On failure, cancel or expiry (default TTL 15 minutes, D-1), `reserved` decreases in the same
   transaction and the reservation is marked released.
5. On shipment, `on_hand` decreases and `reserved` decreases; both changes are recorded as stock
   movements with before/after values.

## Guarantees

- The conditional `UPDATE` is the concurrency boundary; no read-then-write in application code.
- A real-PostgreSQL test with N parallel requests for the last unit must show exactly one success.
- Admin adjustments require a reason and write an append-only movement row.
- Low-stock thresholds are per variant; restock notifications fire only when available becomes
  positive.
- Saved carts and unverified checkouts never reserve stock.
