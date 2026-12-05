# Containers and module boundaries

| Container | Runtime | Responsibility |
|---|---|---|
| `apps/storefront` | Next.js 16 (Node) | Public storefront, SEO routes, session cookie for OTP-verified actions |
| `apps/admin` | Next.js 16 (Node) | Staff panel on a separate origin; staff session cookie |
| `apps/api` | NestJS 11 (Node 24) | REST API, authorization boundary, all business rules |
| `apps/worker` | Node (BullMQ) | OTP/SMS/email send, reservation expiry, webhook retries, outbox relay |
| PostgreSQL 17 | managed/local | System of record; transactions and row locks for stock/payment invariants |
| Redis 7 | managed/local | Rate limits, OTP throttles, queues (no business truth) |
| S3-compatible | managed/local | Product media, review/return images, generated documents |

## API modules (modular monolith, one deployment)

`auth`, `staff`, `catalog`, `media`, `inventory`, `pricing`, `cart`, `checkout`, `orders`,
`payments`, `refunds`, `shipping`, `returns`, `reviews`, `wishlist`, `notifications`, `content`,
`support`, `reports`, `settings`, `audit`.

Rules:

- A module owns its tables; cross-module reads go through a service interface, not raw tables.
- Controllers are thin: validate (Zod), authorize, call a service, map to a response DTO.
- The API is the only writer of money, stock, order and payment state.
- Events that must survive failure are written to an outbox in the same transaction as the change;
  the worker relays them.
- Extract a module into a service only on measured need (ADR: modular monolith).

## Current implementation status

Phase 1 skeleton only: `HealthModule` at `GET /api/health`. No auth, catalog, cart, checkout,
payment or admin app exists yet. The storefront is a design-system scaffold.
