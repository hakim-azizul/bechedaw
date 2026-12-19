Purpose: Index every endpoint with a stable API-ID, method, path, auth, role, and purpose.

# Endpoints index

> Conventions: [conventions.md](conventions.md). Each endpoint's full contract lives in its resource file below.

| ID | Method | Path | Auth | Role | Purpose | File |
|---|---|---|---|---|---|---|
| API-AUTH-01 | POST | `/api/auth/register` | Public | Visitor | Register with `intent=buy\|sell` (Q-30) | [auth.md](auth.md) |
| API-AUTH-02 | POST | `/api/auth/login` | Public | Visitor | Email/password login | [auth.md](auth.md) |
| API-AUTH-03 | POST | `/api/auth/logout` | Cookie | Any | Secure logout | [auth.md](auth.md) |
| API-AUTH-04 | GET | `/api/auth/session` | Cookie | Any | Rehydrate session on refresh | [auth.md](auth.md) |
| API-AUTH-05 | GET | `/api/auth/jwks` | Public | — | BetterAuth JWKS for Express verification | [auth.md](auth.md) |
| API-AUTH-06 | GET | `/api/auth/token` | Cookie | Any | Short-lived JWT for protected API calls (Q-83) | [auth.md](auth.md) |
| API-USER-01 | GET | `/api/users/me` | Bearer+DB | Any | Own profile | [users.md](users.md) |
| API-USER-02 | PATCH | `/api/users/me` | Bearer+DB | Any | Update name, image, phone, address, business info | [users.md](users.md) |
| API-USER-03 | GET | `/api/users` | Bearer+DB | Admin | User list/search | [users.md](users.md) |
| API-USER-04 | GET | `/api/users/:id` | Bearer+DB | Admin | User detail + orders | [users.md](users.md) |
| API-USER-05 | POST | `/api/users/:id/ban` | Bearer+DB | Admin | Ban/suspend + propagate/cancel pending orders (Q-48/Q-70) | [users.md](users.md) |
| API-USER-06 | POST | `/api/users/:id/unban` | Bearer+DB | Admin | Unban + propagate (Q-66/Q-70) | [users.md](users.md) |
| API-USER-07 | POST | `/api/users/:id/promote` | Bearer+DB | Admin | Promote to seller (Q-17/Q-49) | [users.md](users.md) |
| API-SELLERAPP-01 | POST | `/api/seller-applications` | Bearer+DB | User | Become a Seller application | [seller-applications.md](seller-applications.md) |
| API-SELLERAPP-02 | GET | `/api/seller-applications/me` | Bearer+DB | User | Own application status | [seller-applications.md](seller-applications.md) |
| API-SELLERAPP-03 | POST | `/api/seller-applications/:id/document` | Bearer+DB | Owner | Attach NID document (Q-54) | [seller-applications.md](seller-applications.md) |
| API-SELLERAPP-04 | GET | `/api/seller-applications` | Bearer+DB | Admin | Review queue with Incomplete badge | [seller-applications.md](seller-applications.md) |
| API-SELLERAPP-05 | POST | `/api/seller-applications/:id/approve` | Bearer+DB | Admin | Atomic approval (Q-49) | [seller-applications.md](seller-applications.md) |
| API-SELLERAPP-06 | POST | `/api/seller-applications/:id/reject` | Bearer+DB | Admin | Rejection (final) | [seller-applications.md](seller-applications.md) |
| API-SELLERAPP-07 | POST | `/api/seller-applications/:id/reapply` | Bearer+DB | User/Seller | New application record | [seller-applications.md](seller-applications.md) |
| API-CATEGORY-01 | GET | `/api/categories` | Public | — | Active categories | [categories.md](categories.md) |
| API-CATEGORY-02 | GET | `/api/categories/:slug` | Public | — | Category detail by slug (Q-79) | [categories.md](categories.md) |
| API-CATEGORY-03 | POST | `/api/categories` | Bearer+DB | Admin | Create category | [categories.md](categories.md) |
| API-CATEGORY-04 | PATCH | `/api/categories/:id` | Bearer+DB | Admin | Update category | [categories.md](categories.md) |
| API-CATEGORY-05 | DELETE | `/api/categories/:id` | Bearer+DB | Admin | Delete if no listings (BR-LIST-06) | [categories.md](categories.md) |
| API-LISTING-01 | GET | `/api/listings` | Public | — | Search/filter/sort/paginate (Challenge 2, Q-57) | [listings.md](listings.md) |
| API-LISTING-02 | GET | `/api/listings/featured` | Public | — | Home featured listings | [listings.md](listings.md) |
| API-LISTING-03 | GET | `/api/listings/:id` | Public (optionalAuth) | - | Detail with seller trust score; view increment only for public approved non-owner/admin (Q-82a/b) | [listings.md](listings.md) |
| API-LISTING-04 | POST | `/api/listings` | Bearer+DB | Seller approved | Create listing (`pending`) | [listings.md](listings.md) |
| API-LISTING-05 | PATCH | `/api/listings/:id` | Bearer+DB | Owner seller | Edit, re-moderation rules (Q-47) | [listings.md](listings.md) |
| API-LISTING-06 | DELETE | `/api/listings/:id` | Bearer+DB | Owner/Admin | Soft delete with guards (Q-46) | [listings.md](listings.md) |
| API-LISTING-07 | GET | `/api/listings/mine` | Bearer+DB | Seller approved | My Listings table | [listings.md](listings.md) |
| API-LISTING-08 | POST | `/api/listings/:id/approve` | Bearer+DB | Admin | Approve pending listing | [admin.md](admin.md) |
| API-LISTING-09 | POST | `/api/listings/:id/reject` | Bearer+DB | Admin | Reject with `rejectionReason` | [admin.md](admin.md) |
| API-LISTING-10 | POST | `/api/listings/:id/feature` | Bearer+DB | Admin | Feature/unfeature (Q-25) | [admin.md](admin.md) |
| API-LISTING-11 | POST | `/api/listings/:id/remove` | Bearer+DB | Admin | Remove + cancel/expire/release (Q-51) | [admin.md](admin.md) |
| API-ORDER-01 | POST | `/api/orders/checkout` | Bearer+DB | Buyer | Reserve + create order + session; reuse open session (Q-72/Q-75) | [orders.md](orders.md) |
| API-ORDER-02 | GET | `/api/orders/mine` | Bearer+DB | Buyer | My Orders / My Purchases | [orders.md](orders.md) |
| API-ORDER-03 | GET | `/api/orders/:id` | Bearer+DB | Owner/Admin | Order detail + timeline | [orders.md](orders.md) |
| API-ORDER-04 | POST | `/api/orders/:id/cancel` | Bearer+DB | Buyer | Cancel + expire session; complete => confirm (Q-50/Q-65) | [orders.md](orders.md) |
| API-ORDER-05 | POST | `/api/orders/:id/mark-shipped` | Bearer+DB | Seller owner | Mark shipped (Q-53 guard) | [orders.md](orders.md) |
| API-ORDER-06 | POST | `/api/orders/:id/mark-delivered` | Bearer+DB | Buyer/Seller | Mark delivered + `deliveredBy` | [orders.md](orders.md) |
| API-ORDER-07 | POST | `/api/orders/:id/refund-request` | Bearer+DB | Buyer | Create refund request (Q-53) | [orders.md](orders.md) |
| API-ORDER-08 | GET | `/api/orders/sales` | Bearer+DB | Seller approved | My Sales | [orders.md](orders.md) |
| API-ORDER-09 | GET | `/api/orders/:id/receipt` | Bearer+DB | Buyer/Admin | Receipt for paid orders (Q-24) | [orders.md](orders.md) |
| API-ORDER-10 | GET | `/api/orders` | Bearer+DB | Admin | All orders with filters | [admin.md](admin.md) |
| API-ORDER-11 | POST | `/api/orders/:id/refund-decision` | Bearer+DB | Admin | Approve (and execute the Stripe refund) or reject (Q-42/Q-61) | [admin.md](admin.md) |
| API-ORDER-12 | POST | `/api/orders/:id/leave-payment` | Bearer+DB | Buyer | Back from Stripe without paying: shorter reservation, cancel limit (Q-107) | [orders.md](orders.md) |
| API-PAYMENT-01 | POST | `/api/payments/retry` | Bearer+DB | Buyer | New session first, DB write, then expire old (Q-72) | [payments.md](payments.md) |
| API-PAYMENT-02 | GET | `/api/payments/callback` | Public (Stripe) | — | Primary verification + redirect (Q-21) | [payments.md](payments.md) |
| API-PAYMENT-03 | POST | `/api/payments/webhook` | Public (signature) | — | Safety net + session expired (Q-42/Q-50) | [payments.md](payments.md) |
| API-PAYMENT-04 | — | — | — | — | RETIRED: unused; see API-PAYMENT-05 and API-ADMIN-03 (Q-92) | [payments.md](payments.md) |
| API-PAYMENT-05 | GET | `/api/payments/history` | Bearer+DB | Owner/Admin | Payment history | [payments.md](payments.md) |
| API-PAYMENT-06 | — | — | — | — | RETIRED: merged into API-ORDER-11 (execute) and API-PAYMENT-07 (retry) | [payments.md](payments.md) |
| API-PAYMENT-07 | POST | `/api/payments/:id/refund/retry` | Bearer+DB | Admin | Retry failed auto/approved refund idempotently (Q-61/Q-71f) | [payments.md](payments.md) |
| API-REVIEW-01 | POST | `/api/reviews` | Bearer+DB | Buyer | Review delivered order | [reviews.md](reviews.md) |
| API-REVIEW-02 | GET | `/api/reviews/mine` | Bearer+DB | Buyer | My Reviews | [reviews.md](reviews.md) |
| API-REVIEW-03 | GET | `/api/reviews/seller/:sellerId` | Public | — | Seller reviews + trust score | [reviews.md](reviews.md) |
| API-REVIEW-04 | GET | `/api/reviews` | Bearer+DB | Admin | All reviews | [admin.md](admin.md) |
| API-REVIEW-05 | DELETE | `/api/reviews/:id` | Bearer+DB | Admin | Remove abusive review | [admin.md](admin.md) |
| API-REVIEW-06 | GET | `/api/reviews/testimonials` | Public | — | Home testimonials (Q-20) | [reviews.md](reviews.md) |
| API-WISHLIST-01 | GET | `/api/wishlist` | Bearer+DB | Buyer | Wishlist items | [wishlist.md](wishlist.md) |
| API-WISHLIST-02 | POST | `/api/wishlist/:listingId` | Bearer+DB | Buyer | Add | [wishlist.md](wishlist.md) |
| API-WISHLIST-03 | DELETE | `/api/wishlist/:listingId` | Bearer+DB | Buyer | Remove | [wishlist.md](wishlist.md) |
| API-NOTIF-01 | GET | `/api/notifications` | Bearer+DB | Any | Inbox | [notifications.md](notifications.md) |
| API-NOTIF-02 | GET | `/api/notifications/unread-count` | Bearer+DB | Any | Bell count | [notifications.md](notifications.md) |
| API-NOTIF-03 | POST | `/api/notifications/:id/read` | Bearer+DB | Owner | Mark read | [notifications.md](notifications.md) |
| API-NOTIF-04 | POST | `/api/notifications/read-all` | Bearer+DB | Owner | Mark all read | [notifications.md](notifications.md) |
| API-ADMIN-01 | — | — | — | — | RETIRED: duplicate of API-ANALYTICS-03 | [admin.md](admin.md) |
| API-ADMIN-02 | GET | `/api/admin/sellers` | Bearer+DB | Admin | Seller accounts by status | [admin.md](admin.md) |
| API-ADMIN-03 | GET | `/api/admin/transactions` | Bearer+DB | Admin | Platform-wide payments | [admin.md](admin.md) |
| API-ADMIN-04 | GET | `/api/admin/refunds/needs-attention` | Bearer+DB | Admin | Needs-attention refund rows (BR-PAY-16) + retry target list | [admin.md](admin.md) |
| API-ADMIN-05 | GET | `/api/admin/listings` | Bearer+DB | Admin | All listings in any status: search, filter, sort | [admin.md](admin.md) |
| API-ANALYTICS-01 | GET | `/api/analytics/user/overview` | Bearer+DB | Buyer | User dashboard stats | [analytics.md](analytics.md) |
| API-ANALYTICS-02 | GET | `/api/analytics/seller/overview` | Bearer+DB | Seller | Seller dashboard stats | [analytics.md](analytics.md) |
| API-ANALYTICS-03 | GET | `/api/analytics/admin/overview` | Bearer+DB | Admin | Admin dashboard stats + trends | [analytics.md](analytics.md) |
| API-ANALYTICS-04 | GET | `/api/analytics/seller/revenue-trends` | Bearer+DB | Seller | Monthly revenue (12 months) | [analytics.md](analytics.md) |
| API-ANALYTICS-05 | — | — | — | — | RETIRED: part of API-ANALYTICS-03 (Q-92) | [analytics.md](analytics.md) |
| API-ANALYTICS-06 | GET | `/api/analytics/admin/categories` | Bearer+DB | Admin | Popular categories | [analytics.md](analytics.md) |
| API-ANALYTICS-07 | GET | `/api/analytics/admin/applications` | Bearer+DB | Admin | Pending counts + approval trends | [analytics.md](analytics.md) |
| API-ANALYTICS-08 | — | — | — | — | RETIRED: part of API-LISTING-03 and API-REVIEW-03 (Q-92) | [analytics.md](analytics.md) |
| API-ANALYTICS-09 | — | — | — | — | RETIRED: duplicate of API-REVIEW-06 | [analytics.md](analytics.md) |
| API-AI-01 | POST | `/api/ai/chat` | Public (optionalAuth) | Any, incl. guests | Bechedaw Assistant chat (Q-85) | [ai-assistant.md](ai-assistant.md) |
| API-AI-02 | GET | `/api/ai/categories` | Public (optionalAuth) | Any, incl. guests | Category/condition help (Q-85) | [ai-assistant.md](ai-assistant.md) |
| API-UPLOAD-01 | POST | `/api/uploads/sign` | Bearer+DB | Any | Signed Cloudinary params per upload kind (Q-91) | [uploads.md](uploads.md) |
| API-UPLOAD-02 | GET | `/api/uploads/document/:id` | Bearer+DB | Admin | Short-lived signed NID URL | [uploads.md](uploads.md) |
| API-SYSTEM-01 | GET | `/api/health` | Public | — | Deployment health check | [conventions.md](conventions.md) |
| API-SYSTEM-02 | GET | `/` | Public | — | Server URL message | [conventions.md](conventions.md) |

## Transition → endpoint map

| Transition | Endpoint |
|---|---|
| Listing create / edit / resubmit / delete | API-LISTING-04 / 05 / 05 / 06 |
| Listing approve / reject / remove | API-LISTING-08 / 09 / 11 |
| Order create, cancel, ship, deliver | API-ORDER-01 / 04 / 05 / 06 |
| Order refund request / decision | API-ORDER-07 / 11 |
| Lazy stale cancel / session expiry | API-ORDER-01 (reserve access), API-ORDER-03 (open), API-PAYMENT-03 (`checkout.session.expired`) |
| Payment pending→paid/failed, paid→refunded | API-PAYMENT-02 / 03, API-ORDER-11, API-PAYMENT-07 |
| Application submit / attach / approve / reject / re-apply | API-SELLERAPP-01 / 03 / 05 / 06 / 07 |
| Role pair changes (promote, approval) | API-USER-07, API-SELLERAPP-05 |
| Ban / unban | API-USER-05 / 06 |
| Category CRUD | API-CATEGORY-03/04/05 |

## Dashboard widget → endpoint map

| Brief widget | Endpoint |
|---|---|
| User: Total Orders, Amount Spent, Wishlist Count, Recent Orders, Recent Reviews | API-ANALYTICS-01, API-WISHLIST-01 |
| User: My Orders / details / receipt / delivered / review | API-ORDER-02/03/09/06, API-REVIEW-01 |
| User / Seller / Admin: payment history | API-PAYMENT-05 (`scope=mine` / `scope=sales`), API-ADMIN-03 |
| User: Become a Seller status | API-SELLERAPP-02 |
| Seller: Total Listings, Orders, Revenue, Pending Shipments, Recent Orders | API-ANALYTICS-02 |
| Seller: My Listings / Create / Edit / Delete | API-LISTING-07/04/05/06 |
| Seller: My Sales | API-ORDER-08 |
| Seller: My Purchases | API-ORDER-02 |
| Admin: Users, Sellers, Listings, Orders, Revenue, trends | API-ANALYTICS-03 |
| Admin: Manage Users / Sellers / Listings / Categories / Orders / Transactions / Reviews | API-USER-03, API-ADMIN-02, API-ADMIN-05, API-CATEGORY-01, API-ORDER-10, API-ADMIN-03, API-REVIEW-04 |
| Admin: refund decisions | API-ORDER-11, API-PAYMENT-07 |
| Notifications bell | API-NOTIF-02, API-NOTIF-01 |

## Related docs

- [conventions.md](conventions.md)
- [middleware.md](middleware.md)
- [payment-flow.md](payment-flow.md)
