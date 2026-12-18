Purpose: List every index with its exact MongoDB specification and the exact query it serves.

# Indexes

> Field ownership: [`collections/`](collections/). Queries originate in [`../api/listings.md`](../api/listings.md) and pipelines in [aggregation-pipelines.md](aggregation-pipelines.md). Q-57 removed the text index and the location compound index; title/description/location matching uses escaped case-insensitive `$regex`.

| # | Collection | Index specification | Type | Exact query served |
|---|---|---|---|---|
| 1 | `users` | `{ email: 1 }` | Unique | `db.users.findOne({ email: normalizedEmail })` — login lookup and registration uniqueness (BR-AUTH-01). |
| 2 | `payments` | `{ transactionId: 1 }` | Unique | `db.payments.findOne({ transactionId })` — callback/webhook idempotency (BR-PAY-01). |
| 3 | `reviews` | `{ orderId: 1 }` | Unique | `db.reviews.findOne({ orderId })` — one review per order (BR-REVIEW-01). |
| 4 | `payments` | `{ orderId: 1 }`, partialFilterExpression `{ status: 'paid' }` | Partial unique | `db.payments.find({ orderId, status: 'paid' })` — at most one paid payment per order (Q-43, BR-PAY-08). |
| 5 | `sellerApplications` | `{ userId: 1 }`, partialFilterExpression `{ status: 'pending' }` | Partial unique | `db.sellerApplications.findOne({ userId, status: 'pending' })` — submit/re-apply guard (Q-49, BR-SELLER-07). |
| 6 | `categories` | `{ name: 1 }`, collation `{ locale: 'en', strength: 2 }` | Unique, case-insensitive | `db.categories.findOne({ name })` — category creation uniqueness. |
| 7 | `listings` | `{ status: 1, sellerIsBanned: 1, deletedAt: 1, categoryId: 1, createdAt: -1 }` | Compound | Category filter + newest sort (FR-SEARCH-02, FR-SEARCH-03). |
| 8 | `listings` | `{ status: 1, sellerIsBanned: 1, deletedAt: 1, price: 1, createdAt: -1 }` | Compound | Price min/max filter with low→high or high→low sort (FR-SEARCH-02, FR-SEARCH-03). |
| 9 | `listings` | `{ status: 1, sellerIsBanned: 1, deletedAt: 1, condition: 1, createdAt: -1 }` | Compound | Condition filter + newest sort (FR-SEARCH-02, FR-SEARCH-03). |
| 10 | `listings` | `{ status: 1, sellerIsBanned: 1, deletedAt: 1, views: -1 }` | Compound | Popularity sort (FR-SEARCH-03). |
| 11 | `listings` | `{ status: 1, sellerIsBanned: 1, deletedAt: 1, categoryId: 1, price: 1 }` | Compound | Combined category + price range filter before sort (FR-SEARCH-02). |
| 12 | `listings` | `{ status: 1, sellerIsBanned: 1, deletedAt: 1, isFeatured: 1, createdAt: -1 }` | Compound | Featured home query: `{ status:'approved', sellerIsBanned:false, deletedAt:null, isFeatured:true }` sorted by `createdAt: -1` (FR-LIST-06). |
| 13 | `listings` | `{ status: 1, createdAt: -1 }` | Compound | Admin pending queue: `{ status:'pending' }` sorted by `createdAt: -1` (FR-ADMIN-04). |
| 14 | `notifications` | `{ userId: 1, isRead: 1, createdAt: -1 }` | Compound | Bell dropdown and unread count (FR-NOTIF-07). |
| 15 | `orders` | `{ buyerId: 1, createdAt: -1 }` | Compound | My Orders / My Purchases / user overview (FR-ORDER-03, FR-ANALYTICS-08). |
| 16 | `orders` | `{ sellerId: 1, createdAt: -1 }` | Compound | My Sales / seller totals (FR-ORDER-03, FR-ANALYTICS-01). |
| 17 | `orders` | `{ listingId: 1, status: 1 }` | Compound | Deletion guard: find orders attached to a listing by status (BR-LIST-07). |
| 18 | `orders` | `{ status: 1, createdAt: -1 }` | Compound | Admin order list filtered by status and sorted (FR-ADMIN-06). |
| 19 | `orders` | `{ status: 1, expiresAt: 1 }` | Compound | Lazy stale sweep: `{ status:'pending', expiresAt: { $lt: now } }` on reserve/open access (Q-39, FR-ORDER-11). |
| 20 | `payments` | `{ orderId: 1, createdAt: -1 }` | Compound | Payment history for one order and dashboard transaction lists (FR-PAY-06, FR-ADMIN-07). |
| 21 | `reviews` | `{ sellerId: 1, createdAt: -1 }` | Compound | Trust score and reviews for a seller (FR-REVIEW-05). |
| 22 | `reviews` | `{ reviewerId: 1, createdAt: -1 }` | Compound | My Reviews page (FR-REVIEW-03). |
| 23 | `reviews` | `{ rating: 1, createdAt: -1 }` | Compound | Testimonials pipeline `{ rating: { $gte: 4 } }` sorted newest (FR-REVIEW-06). |
| 24 | `listings` | `{ sellerId: 1, createdAt: -1 }` | Compound | My Listings (FR-LIST-02, FR-LIST-03). |
| 25 | `sellerApplications` | `{ status: 1, createdAt: -1 }` | Compound | Admin review queue (FR-ADMIN-03). |
| 26 | `orders` | `{ listingId: 1 }`, partialFilterExpression `{ status: 'pending' }` | Partial unique | `db.orders.findOne({ listingId, status: 'pending' })` — one pending order per listing; Buy Now reuses existing pending order (Q-63, BR-ORDER-12). |
| 27 | `orders` | `{ sessionId: 1 }`, partialFilterExpression `{ sessionId: { $type: 'string' } }` | Partial unique | `db.orders.findOne({ sessionId })` — current live session lookup (field omitted until set; never stored as null) (Q-68/Q-71a, BR-PAY-11). |
| 28 | `payments` | `{ refundError: 1, createdAt: -1 }`, partialFilterExpression `{ refundError: { $type: 'string' } }` | Partial | `db.payments.find({ refundError: { $type: 'string' } }).sort({ createdAt: -1 })` - admin needs-attention refund list (Q-71f, BR-PAY-16). |
| 29 | `payments` | `{ "gatewayResponse.paymentIntentId": 1 }`, partialFilterExpression `{ "gatewayResponse.paymentIntentId": { $type: 'string' } }` | Partial | `db.payments.findOne({ "gatewayResponse.paymentIntentId": paymentIntentId })` - locate payment for `charge.refunded` webhook (Q-73, BR-PAY-13). |
| 30 | `categories` | `{ slug: 1 }` | Unique | `db.categories.findOne({ slug })` — resolve category by slug for `/categories/[slug]` and public API (Q-79). |

## Index rules

- `api/src/db/indexes.ts` creates the indexes when a server instance starts; each task adds those of its own collections. BetterAuth creates row 1 itself.
- Every public listing query includes `status:'approved'`, `sellerIsBanned:false`, and `deletedAt:null` (Q-07, Q-46, Phase 2 requirement 1).
- Title/description/location matching uses escaped case-insensitive `$regex` and therefore does not use an index; escape all input before building the regex (Q-57, BR-SEARCH-02, NFR-SEC-13).
- Price sort uses one ascending index in either direction; MongoDB can scan it backwards.
- Partial unique indexes (rows 4, 5, 26) enforce Q-43, Q-49, and Q-63 at the database level; service checks produce friendly `409` messages.

## Related docs

- [overview.md](overview.md)
- [aggregation-pipelines.md](aggregation-pipelines.md)
- [data-integrity.md](data-integrity.md)

