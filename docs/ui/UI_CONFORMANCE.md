# UI_CONFORMANCE.md

Conformance of the approved sample (`approved/novacart.html`) to this project.
Outcome values: **adopted** · **adapted** (reason given) · **removed** (reason + workplan reference) ·
**new** (required by the workplan, absent from the sample). Fixture-backed rows say so.

Keep this matrix current: every screen delivered in a phase updates its row, and a phase gate needs
zero unresolved rows for that phase.

## Routes

| Sample route | Project route | Outcome | Note |
|---|---|---|---|
| `home` (SaaS marketing hero, fake revenue chart, cube, AI chat) | `/[locale]` | adapted | Split hero + featured ring kept; SaaS sections, fake stats, cube and assistant removed (scope: workplan 2.4, no live chat). Sections follow workplan 2.4 order from CMS templates. |
| `store` | `/[locale]/c/[slug]`, `/search` | adapted | Filter chips + drawer, server search, grid 2/3/4/5 columns; category tabs become chips. |
| `product` | `/[locale]/p/[slug]` | adapted | Split layout kept; adds gallery, variants, stock, restock, reviews, accordions. |
| `cart` | `/[locale]/cart` + mini-cart | adapted | Server totals, zone delivery, free-shipping meter, inline stock warnings. |
| `checkout` | `/[locale]/checkout` | adapted | Single-column step-by-step; sample's demo form and "Test payment" removed except sandbox mode. |
| `success` | `/order/confirmed/[token]` | adapted | Detailed confirmation; unguessable token; confetti once, motion-gated. |
| `dashboard` | admin `/` | adapted | Real report data by permission; sample's fake numbers removed. |
| `orders` | admin `/orders` | adapted | Server-side table; dock sub-nav; permission export. |
| `order` | admin `/orders/[id]` | adapted | Real state-machine stepper, payments, shipment, refund, documents. |
| `products` | admin `/catalog/products` | adapted | Server table, filters, bulk actions, column controls. |
| `add-product` | admin `/catalog/products/[id]` | adapted | Eight editor sections, EN/BN tabs, review flow, unsaved guard. |
| `shoppers` | admin `/customers` | adapted | Contact records + consents; segment labels removed (not in workplan). |
| `analytics` | admin `/reports` | adapted | Real BDT data, filters, CSV by permission, table alternative. |
| `marketing` | admin `/marketing` | adapted | Full coupon/promotion module replaces the demo code form. |
| `store-settings` | admin `/settings/...` | adapted | Audited settings groups; provider fields write-only. |
| `signin` | admin `/login` | adapted | Staff only, 2FA step, no sign-up, generic errors. |
| `notfound` | `/404`, `/error`, offline | adapted | Drifting-object concept as SVG; no emoji (sample defect 11). |
| `features` | — | removed | SaaS marketing, out of scope (workplan 2.1). |
| `pricing` | — | removed | SaaS marketing, out of scope. |
| `integrations` | — | removed | SaaS marketing; provider settings live in Settings → Payments. |
| `stories`, `blog`, `article`, `changelog` | — | removed | Content marketing, out of scope for the storefront. |
| `assistant` | — | removed | No live chat (workplan 2.3); contact form/FAQ/WhatsApp remain. |
| `signup`, `forgot`, `onboarding` (customer) | — | removed | Guest-only checkout, no customer accounts (workplan 2.3). |
| `billing` | — | removed | Not a SaaS; payments settings replace it. |
| `help` | `/[locale]/faq` | adopted | Accordions, searchable, CMS-driven. |
| `about`, `contact`, `privacy`, `terms` | `/[locale]/about`, `/contact`, `/policies/[slug]` | adopted | Real content only; policy text is owner/legal content (placeholder seeds). |
| — | `/[locale]/track`, `/wishlist`, `/returns/new`, `/returns/track`, `/stores`, `/stores/[slug]`, cookie center | new | Built from existing components; OTP, timeline, locator, consent. |
| — | admin stock, shipping, storefront CMS, staff/roles, reviews, inquiries, returns/refunds, notifications, audit log | new | Navigation per workplan 4.3. |

## Components and effects

| Sample element | Outcome | Note / implementation |
|---|---|---|
| Sticky header, logo animation, pink underline | adopted | 68px header, tokenised; mobile becomes a real drawer. |
| Desktop nav + mobile dropdown | adapted | Hybrid mega menu (keyboard, Esc, hover-intent) + focus-trapped drawer with `aria-expanded`. |
| Announcement marquee | adapted | Admin content, scheduled/language-aware; static under reduced motion. |
| Hero product ring + particle canvas | adapted | Client-only, after LCP, static split-hero fallback, button controls instead of drag-only. |
| Perspective floor grid + radial glows | adopted | Decorative; off under reduced motion, hidden tab, low capability. |
| Glass cards + pointer tilt | adapted | Tilt only ≥861px, fine pointer, not on cards with forms/tables; blur restricted by breakpoint. |
| Buttons (pill outline, hover offset shadow) | adapted | Radius 12px per directive; gradient corrected for AA; 44px targets. |
| Tags / badge / live dot | adopted | Tag tones tokenised; live dot = availability with text. |
| Tables | adopted | Sticky head, sortable, numeric alignment, empty state; admin adds pagination/column controls. |
| Dock (secondary nav) | adapted | Becomes admin in-section sub-navigation. |
| Sidebar | adapted | 240px fixed ≥1024px, icon-only tablet, drawer mobile; count badges. |
| Forms and validation | adapted | RHF + Zod later; errors via `aria-invalid`/`aria-describedby`; shake only with motion allowed. |
| Step bars | adapted | Visible labels + `aria-current="step"` (sample defect 3). |
| Filter buttons with `aria-selected` | adapted | `aria-pressed` chips or real tabs (sample defect 2). |
| Toast (single slot, 2.8s) | adapted | Queue; errors persist until dismissed (sample defect 12). |
| Accordion (`details`) | adopted | Styled native details/summary. |
| Product art SVG tint | adopted | Kept as the no-image placeholder; real media renders in the same frame. |
| Price formatting (`$`, `en-US`) | adapted | Central Intl formatter, BDT base, Bangla digits, estimate marker. |
| Meters | adopted | Accessible progressbar roles. |
| Bar/line charts | adapted | Real data, keyboard-focusable points, table alternative. |
| Fly-to-cart | adapted | Fires after API success (or optimistic with rollback); targets visible cart icon. |
| Confetti | adapted | Confirmation only, once, motion-gated. |
| Parcel belt | adapted | Decoration only, admin content, no fictional customer names; off under reduced motion. |
| Count-up numbers | adopted | Static final value under reduced motion. |
| Page-enter animation | adapted | Non-LCP content only; never opacity-0 on the LCP element. |
| Hash routing, global `data-*` click delegation | removed | Real framework routes and React handlers. |
| In-memory product/order/cart arrays | removed | PostgreSQL via API; no business data in local storage. |
| `innerHTML` templating | removed | Framework escaping only; sanitized CMS exception audited. |
| Google Fonts link | removed | Self-hosted Sora/Manrope/Hind Siliguri. |
| Emoji illustrations | removed | SVG illustrations. |
| Fictional-brand disclaimer / "demo only" copy | removed | Replaced with real store copy from settings. |
| Sequential order ids (`NC-1049`) | removed | Unguessable public order number (ADR pending). |

## Built so far (UI-1/UI-2)

| Element | Status | Evidence |
|---|---|---|
| Tokens, contrast fixes, dark theme | done | `npm run verify:contrast` — 18/18 pairs pass |
| Fonts + Bangla fallback | done (review pending) | `/dev/ui` locale toggle; native review logged |
| Buttons, cards, tags, badges, status/stock tags | done | gallery + component tests |
| Fields, phone, OTP, chips, tabs, table, pagination, steps, meter | done | gallery |
| Toast queue, alerts, empty/error/permission states, skeleton | done | gallery |
| Dialog/drawer/confirm (native dialog) | done | gallery |
| Product art, price, stat, breadcrumb, accordion | done | gallery |
| Charts, gallery/zoom, carousel, mega menu, dock, sidebar, announcement bar, promo band, rating, count-up, unsaved guard | new — not built yet | UI-2 remainder |
| Mobile drawer / bottom nav / cookie center / search overlay | new — not built yet | UI-3 |
