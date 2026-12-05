# Database ERD (draft for Phase 1 review)

PostgreSQL 17. All money is integer minor units (poisha) with an explicit currency column; BDT is
the base and charge currency. Timestamps are `timestamptz`, business display time zone
`Asia/Dhaka`. Public identifiers are random, unguessable strings; internal numeric ids are never
exposed.

```mermaid
erDiagram
  STAFF ||--o{ STAFF_SESSION : has
  ROLE ||--o{ STAFF : assigns
  ROLE ||--o{ ROLE_PERMISSION : grants
  CATEGORY ||--o{ PRODUCT : groups
  PRODUCT ||--o{ PRODUCT_VARIANT : has
  PRODUCT ||--o{ PRODUCT_MEDIA : has
  PRODUCT_VARIANT ||--|| STOCK_ITEM : tracks
  PRODUCT_VARIANT ||--o{ STOCK_MOVEMENT : records
  CUSTOMER_CONTACT ||--o{ ORDER : places
  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ PAYMENT_ATTEMPT : attempts
  ORDER ||--o{ SHIPMENT : ships
  ORDER ||--o{ RETURN_REQUEST : returns
  RETURN_REQUEST ||--o{ REFUND : refunds
  ORDER ||--o{ ORDER_EVENT : audits
  COUPON ||--o{ COUPON_REDEMPTION : used_by
  PRODUCT ||--o{ REVIEW : receives
  CUSTOMER_CONTACT ||--o{ WISHLIST_ITEM : saves
  CUSTOMER_CONTACT ||--o{ CONSENT : grants
  STAFF ||--o{ AUDIT_LOG : performs
```

## Core tables (initial)

| Table | Key columns | Invariants |
|---|---|---|
| `staff` | id, employee_code, email, password_hash, role_id, status, totp_secret_enc | unique employee_code/email; one role |
| `role`, `role_permission` | key, permission | permissions are a fixed enum; backend checks |
| `staff_session` | id, staff_id, token_hash, expires_at, revoked_at | short-lived, revocable |
| `category`, `product`, `product_variant` | slug, status, sku, price_minor, compare_at_minor | sku unique; variant belongs to one product |
| `product_media` | product_id, variant_id?, url, alt, position | variant media per variant |
| `stock_item` | variant_id, on_hand, reserved, low_stock_threshold | `available = on_hand - reserved >= 0` (CHECK) |
| `stock_movement` | variant_id, delta, reason, actor, reference, before, after | append-only |
| `customer_contact` | phone (unique), email?, locale, marketing_consent_at | phone is the identity |
| `order` | public_number, status, payment_status, totals, address, placed_at | public_number random; totals stored in minor units |
| `order_item` | order_id, variant_id, qty, unit_price_minor, title_snapshot | price snapshotted at order time |
| `payment_attempt` | order_id, provider, status, amount_minor, idempotency_key, provider_ref | one active attempt per order |
| `refund` | order_id, payment_attempt_id, amount_minor, status, method | sum(refunds) <= captured |
| `shipment` | order_id, courier, tracking_code, status | normalized verified events only |
| `return_request` | order_id, status, reason, inspected_at | restock only after inspection |
| `coupon`, `coupon_redemption` | code, type, value, window, limits | normalized uppercase; atomic redemption count |
| `review` | product_id, rating, body, status, verified_purchase | unpublished until moderated |
| `wishlist_item` | contact_id, variant_id | unique pair; private |
| `consent` | contact_id, kind, granted_at, source | append-only history |
| `notification` | channel, template, status, attempts, payload | no secrets/PII beyond need |
| `audit_log` | actor_type, actor_id, action, entity, entity_id, before/after, at | essential actions only |
| `outbox_event` | type, payload, published_at, attempts | written in business transaction |

## Deliberately absent

Suppliers, purchase orders, warehouses, stock transfers, stocktakes, costing layers, journals,
ledgers, COD settlement accounting (workplan 2.2).

## Next step

Migrate with Prisma 7 once foundations land; partial unique indexes, CHECK constraints and row
locking are raw SQL migrations. Real-PostgreSQL concurrency tests gate Phase 4.
