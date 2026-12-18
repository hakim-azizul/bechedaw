Purpose: Define the shared vocabulary used across all Bechedaw.com planning docs.

# Glossary

| Term | Definition | Owner / reference |
|---|---|---|
| Bechedaw.com | Full-stack role-based community marketplace for pre-owned goods. | [brief](../requirements/original-brief.md) |
| Business collection | One of the eight domain collections: `users`, `categories`, `listings`, `orders`, `payments`, `reviews`, `notifications`, `sellerApplications`. | Q-01; [`../database/overview.md`](../database/overview.md) |
| Internal auth collection | BetterAuth-managed collection (`session`, `account`, `verification`, `jwks`); not counted among the eight business collections. | Q-29 |
| Admin | Platform operator with full oversight (R1). | [roles-and-permissions.md](roles-and-permissions.md) |
| User / Buyer | Registered account with `role=user` (R2). | [state-machines.md](state-machines.md) |
| Seller | Approved account with `role=seller`, `sellerStatus=approved` (R3). Also retains buyer capabilities (R8). | Q-05 |
| Pending seller | `role=seller`, `sellerStatus=pending`; may log in, upload NID/document, cannot create listings, keeps full buyer capabilities (R4). | Q-05, Q-84 |
| Rejected seller | Register-as-Seller rejection (`role=seller` + `sellerStatus=rejected`) or upgrade rejection (`role=user`) (R5/R6). | Q-05 |
| Banned account | `isBanned=true`; listings hidden from public, orders remain visible to admin (R7). | Q-07, Q-18 |
| Seller application | Record in `sellerApplications`; one pending queue for both seller entry paths. | Q-05 |
| Register-as-Seller | Signup with Sell intent; `businessName` at signup, document uploaded on pending status page. | Q-05 |
| Become a Seller | Upgrade flow for existing users; shared form at `/become-seller` and `/dashboard/user/become-seller`. | Q-31 |
| Admin promotion | Admin directly sets `role=seller`, `sellerStatus=approved` and records an approved application. | Q-17 |
| Listing | Seller-created product record; public only when `approved`. | [state-machines.md](state-machines.md) |
| Active (listing) | Reporting alias for `approved` and not sold; never a stored status. | Q-04 |
| Reservation | Temporary hold (`reservedBy`, `reservedUntil`) acquired at checkout via conditional `findOneAndUpdate`; lazily expired. | Q-06 |
| Snapshot | `title`, `price`, `image`, `sellerName` copied into the order so history survives listing deletion. | Q-10 |
| Checkout | Protected route `/checkout/[listingId]` where shipping details are confirmed and payment starts. | Q-26 |
| Callback (payment) | Backend route `GET /api/payments/callback?session_id=...` receiving Stripe's `success_url`; verifies session server-side and redirects to the frontend success page. | Q-21 |
| Webhook | Secondary Stripe notification route; safety net alongside callback; both idempotent. | Q-21 |
| Refund request | `orders.refundRequest` subdocument (`status`, `reason`, `requestedAt`, `decidedAt`), allowed before `delivered`, or within 3 days of seller-marked delivery. | Q-08, Q-41 |
| Trust score | Average rating (1 decimal) plus review count, computed via aggregation, not stored. | Q-09 |
| Timeline | Append-only order status-change entries; includes `deliveredBy`. | Q-16 |
| Intent | Client-supplied `buy` \| `sell` signal at registration; never a role payload. | Q-30 |
| Bechedaw Assistant | Mandatory Gemini-powered shopping assistant; recommends only real platform listings. | Brief Challenge 1 |
| Challenge 2 | Backend search, filtering, sorting, pagination with MongoDB operators. | Brief Challenge 2 |
| Challenge 3 | JWT verification and role-based authorization. | Brief Challenge 3 |
| Challenge 4 | Dashboard statistics from MongoDB aggregation pipelines. | Brief Challenge 4 |

## Related docs

- [state-machines.md](state-machines.md)
- [roles-and-permissions.md](roles-and-permissions.md)
- [business-rules.md](business-rules.md)
- [functional requirements](../requirements/functional-requirements.md)
