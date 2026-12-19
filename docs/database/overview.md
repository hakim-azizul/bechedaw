Purpose: Define the database topology, the single ID type used everywhere, and the index of all collection documents.

# Database overview

> Field ownership is in [`collections/`](collections/); enums are defined in [`../domain/state-machines.md`](../domain/state-machines.md). Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md).

## ID type decision

| Decision | Value |
|---|---|
| ID type for **every** business collection and every reference field | `ObjectId` (MongoDB native, 12-byte, 24-char hex rendering) |
| BetterAuth user ids | `users._id` is an `ObjectId`; BetterAuth issues a string `id` internally, the MongoDB adapter converts string ↔ ObjectId at the storage boundary |
| JWT `sub` | A **string** (`String(user._id)`); converted with `new ObjectId(req.auth.sub)` in the Express auth service (`authService.resolveUser`) before any DB query |
| `$lookup` | Requires identical types on both sides: every foreign key (`sellerId`, `buyerId`, `listingId`, `categoryId`, `orderId`, `userId`, `reviewerId`, `reviewedBy`, `reservedBy`) is `ObjectId` |
| Verification | Confirm the adapter's `id`/`_id` behavior against the installed BetterAuth version at build time; logged as a risk in [`../planning/risks.md`](../planning/risks.md) |

> ASSUMPTION: One ID type avoids `$lookup` type mismatches and cast errors; the adapter conversion point is verified during implementation.

## Collections

| # | Collection | Purpose | Document |
|---|---|---|---|
| 1 | `users` | Admin, user, and seller accounts | [collections/users.md](collections/users.md) |
| 2 | `categories` | Product categories | [collections/categories.md](collections/categories.md) |
| 3 | `listings` | Seller product listings | [collections/listings.md](collections/listings.md) |
| 4 | `orders` | Purchase orders, snapshots, timeline, refunds | [collections/orders.md](collections/orders.md) |
| 5 | `payments` | Payment attempts per order | [collections/payments.md](collections/payments.md) |
| 6 | `reviews` | One review per delivered order | [collections/reviews.md](collections/reviews.md) |
| 7 | `notifications` | Persisted in-app notifications (Q-01) | [collections/notifications.md](collections/notifications.md) |
| 8 | `sellerApplications` | Seller approval queue | [collections/seller-applications.md](collections/seller-applications.md) |
| — | Internal auth collections | `session`, `account`, `verification`, `jwks` — not counted among the eight business collections (Q-29) | [collections/betterauth-internal.md](collections/betterauth-internal.md) |
| — | Internal counters | `rateLimits` — temporary, deleted by a TTL index (Q-99, Q-107) | [../api/middleware.md](../api/middleware.md) |

## Conventions

- Money is a **number in major units**; minor-unit conversion happens only at the Stripe boundary; currency is one config value, BDT (Q-32).
- All dates are UTC `Date`; `createdAt`/`updatedAt` are server-set.
- Every extension beyond the brief is marked `> ASSUMPTION:` in its collection file.
- Soft delete uses `deletedAt`; no business record is hard-deleted while referenced (Q-46).

## Related docs

- [erd.md](erd.md)
- [indexes.md](indexes.md)
- [data-integrity.md](data-integrity.md)
- [architecture/auth-architecture.md](../architecture/auth-architecture.md)
