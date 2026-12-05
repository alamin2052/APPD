# System context

```mermaid
flowchart TB
  customer[Customer<br/>guest checkout] -->|HTTPS| storefront[Storefront<br/>Next.js]
  staff[Store staff] -->|HTTPS| admin[Admin panel<br/>Next.js]
  storefront -->|REST /api| api[API<br/>NestJS modular monolith]
  admin -->|REST /api| api
  worker[Worker process] --> api
  api --> pg[(PostgreSQL 17)]
  api --> redis[(Redis / BullMQ)]
  api --> s3[(S3-compatible storage)]
  worker --> pg
  worker --> redis
  worker -->|sandbox first| providers[[Payment, courier, SMS, email providers]]
```

## Actors

- **Customer** — no account. Browses, orders as a guest, verifies phone by OTP for order lookup,
  wishlist and returns. Uses Bangla or English; BDT prices.
- **Store staff** — roles: Super Admin, Store Manager, Product Manager, Order Manager, Marketing &
  Content Manager, Support Staff. English admin UI; 2FA mandatory for privileged roles.
- **Owner** — supplies business/legal facts, provider contracts and launch approval (P9 Hard Stops).

## Trust boundaries

1. Browser ↔ edge/CDN ↔ Next.js server: all input untrusted; server renders and signs cookies.
2. Next.js server ↔ API: credentialed calls; the API re-checks every permission and recomputes
   every price, stock level and status.
3. API ↔ database: parameterised SQL through Prisma, transactions for invariants.
4. API/worker ↔ third parties: sandbox adapters first (T1), server-to-server verification, webhook
   signature and replay checks.
5. Admin origin ≠ storefront origin; no public link, separate cookies and CSP.

## Out of scope

Suppliers, procurement, warehouses, stock transfers, inventory costing, accounting ledgers, generic
approval engines, enterprise employee administration (workplan 2.2). None may be added without a
written scope change.
