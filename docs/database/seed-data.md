Purpose: Define deterministic seed data for development, demos, and the three roles' test credentials.

# Seed data

> All ids are `ObjectId` ([overview.md](overview.md)); passwords are hashed in BetterAuth `account`, not `users` (Q-29). Enums: [`../domain/state-machines.md`](../domain/state-machines.md).

## Accounts

| Role | Email | Password | `sellerStatus` | `isBanned` | Purpose |
|---|---|---|---|---|---|
| Admin | `admin@bechedaw.com` | `Admin123` | — | `false` | Admin dashboard, moderation, refunds. |
| User | `buyer@bechedaw.com` | `Buyer123` | — | `false` | Buyer flows, wishlist, reviews. |
| Seller (approved) | `seller@bechedaw.com` | `Seller123` | `approved` | `false` | Listings, sales, fulfillment. |
| Pending seller | `pending@bechedaw.com` | `Pending123` | `pending` | `false` | Status page and NID upload; seller APIs return `403`. |
| Rejected seller | `rejected@bechedaw.com` | `Rejected123` | `rejected` | `false` | Re-apply flow. |
| Banned seller | `banned@bechedaw.com` | `Banned123` | `approved` | `true` | Hidden listings, admin-visible orders. |

## Categories

Electronics, Furniture, Vehicles, Books, Fashion, Home Appliances — all `isActive=true` except one inactive category to test filtering.

## Listings

At least **25 approved** listings so page size 12 yields two pages; plus:

| Status | Count | Notes |
|---|---|---|
| `approved` | ≥ 25 | Mix of conditions, locations, categories, prices; at least four `isFeatured=true` (one full home page row); one reserved by buyer. |
| `pending` | 3 | Awaiting admin approval. |
| `rejected` | 2 | With `rejectionReason` set. |
| `sold` | 3 | Read-only; referenced by delivered orders. |
| soft-deleted | 1 | `deletedAt` set; referenced by a historical order. |
| banned-seller | 2 | `sellerIsBanned=true`; hidden from public. |

Each approved listing includes realistic `title`, `description`, `images[]`, `price`, `categoryId`, `condition`, `location`, `sellerId`, `views` (varied for popularity sort), and `createdAt` spread across months for newest/trend sorting.

## Orders

Seed one order in each relevant status: `pending` (unpaid, expired reservation), `confirmed` (paid), `shipped`, `delivered` with `deliveredBy=buyer`, `delivered` with `deliveredBy=seller` and a `refundRequest`, `cancelled`, `refunded`. Each includes a `snapshot`, `timeline`, and `shippingAddress`.

## Payments

One `paid` record per paid seed order with unique `transactionId`; one `failed` attempt record for the retry case (Q-43); one `refunded` record for the refunded order.

## Reviews

Reviews for delivered orders only; one order with two attempted reviews in a negative test (second must fail on the unique `orderId` index). Include ratings 3–5 so testimonials and trust-score pipelines produce non-empty results.

## Notifications

One record per type in [`../domain/state-machines.md#enum-registry`](../domain/state-machines.md#enum-registry), with a mix of `isRead` true/false to exercise the unread count.

## Seller applications

| Applicant | Status | `nidOrDocument` | Notes |
|---|---|---|---|
| Pending seller | `pending` | set | "Incomplete" badge test uses a second record with `null`. |
| Rejected seller | `rejected` | set | `rejectionReason` populated; re-apply allowed. |
| User upgrading | `pending` | set | Admin approves atomically (Q-49). |

## Verification checklist

- [ ] All three test credentials log in and reach their dashboards.
- [ ] Pending seller's seller-only API calls return `403`.
- [ ] Browse page shows at least two pages of approved listings.
- [ ] Banned-seller and soft-deleted listings are absent from public results.
- [ ] Admin dashboard aggregates return non-zero values.
- [ ] Duplicate review and duplicate paid-payment attempts fail with `409`.

## Related docs

- [overview.md](overview.md)
- [aggregation-pipelines.md](aggregation-pipelines.md)
- [../planning/testing-plan.md](../planning/testing-plan.md)
