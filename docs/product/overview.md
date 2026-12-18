Purpose: Describe Bechedaw.com's product scope, value proposition, and v1 boundaries.

# Product overview

## One-line summary
Bechedaw.com is a role-based marketplace where people buy and sell pre-owned goods through moderated listings, Stripe Checkout payments, and tracked order fulfillment.

## Target users
- **Buyers (User role):** browse/search listings, buy via Stripe Checkout, track orders, request refunds, review delivered purchases, and wishlist items.
- **Sellers (Seller role, approved):** create/manage listings, fulfill sold orders, view sales/revenue stats, and also buy as a customer.
- **Admins:** moderate users/sellers/listings/categories/orders/refunds/reviews and view platform analytics.

## Core value
- Trust: seller application + admin approval + listing moderation + identity-document review (BR-SELLER-01..05).
- Safe checkout: DB-sourced pricing, reservation/confirmation rules, Stripe verification (BR-ORDER-01, BR-PAY-*).
- Operational clarity: role dashboards with backend-computed stats (FR-ANALYTICS-*).

## V1 scope (from brief)
- Public: home, listings browse/detail, categories, become-a-seller info, about, contact (UI-only), terms.
- Auth: email/password registration with Buy/Sell intent (Q-30), login/logout, session persistence.
- User: dashboard overview, orders/detail/receipt, reviews, wishlist, become-a-seller application, profile.
- Seller: approved-seller dashboard/listings CRUD/sales/purchases/profile; pending/rejected see status flow.
- Admin: overview/users/sellers/listings/categories/orders/transactions/reviews.
- Payments: Stripe Checkout (test mode), backend callback primary + webhook safety net.
- AI: Bechedaw Assistant (Gemini, backend-proxied).

## Out of scope / deferred
- Real shipping carriers, physical return logistics (Q-52 note).
- Google social login (Q-38 DEFERRED).
- Seller promotion payments (Q-25 admin-controlled only).
- Multi-currency runtime selection (Q-32 OPEN; single config).

## Success criteria
- Meets grading/acceptance expectations in [../requirements/grading-checklist.md](../requirements/grading-checklist.md).
- No invented behavior beyond brief except logged `ASSUMPTION:`/Q decisions.

## Related docs

- [roles-and-personas.md](roles-and-personas.md)
- [user-journeys.md](user-journeys.md)
- [../requirements/functional-requirements.md](../requirements/functional-requirements.md)
- [../domain/roles-and-permissions.md](../domain/roles-and-permissions.md)
