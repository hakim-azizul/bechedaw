Purpose: Outline every Challenge 4 and dashboard aggregation pipeline, naming each stage and the field it produces.

# Aggregation pipelines

> All statistics are computed on the backend (Challenge 4); the client renders values only. Enums are defined in [`../domain/state-machines.md`](../domain/state-machines.md). "Active" means `status=approved` (Q-04). Recent = latest 5 and trends = last 12 months (Q-23). Seller-facing order lists/counts exclude `pending` (unpaid); revenue and order counters count only paid, non-refunded payments (Q-71g, BR-ORDER-15).

## 1. Per-seller totals — FR-ANALYTICS-01

Listings: pipeline 4 with `sellerId` added to `$match`.

Orders: the `orders` pipeline of section 6 with `sellerId` added to `$match`; pending shipments are its orders with `status: "confirmed"` (Q-23).

Recent orders: the first 5 of API-ORDER-08, with `$sort` `{ createdAt: -1 }`, `$limit` and `$lookup` from `users` for the buyer. This list also shows refunded orders, which the counters leave out.

## 2. Monthly revenue trends — FR-ANALYTICS-02

```json
[
  { "$match": { "createdAt": { "$gte": "<12 months ago>" }, "paymentStatus": "paid" } },
  { "$group": { "_id": { "$dateToString": { "format": "%Y-%m", "date": "$createdAt", "timezone": "+06:00" } }, "revenue": { "$sum": "$amount" } } },
  { "$project": { "month": "$_id", "revenue": 1, "_id": 0 } },
  { "$sort": { "month": 1 } }
]
```
Runs on `orders`. Seller variant adds `sellerId` to `$match`; admin variant aggregates all orders. `<12 months ago>` is the first day of the month 11 months back, so the result covers 12 calendar months; the service fills months with no data with `0`. Months start and end in Bangladesh time, like every date on the website.

## 3. Monthly order and listing trends — FR-ANALYTICS-05 / FR-ADMIN-09

```json
[
  { "$match": { "createdAt": { "$gte": "<12 months ago>" }, "paymentStatus": "paid" } },
  { "$group": { "_id": { "$dateToString": { "format": "%Y-%m", "date": "$createdAt", "timezone": "+06:00" } }, "orders": { "$sum": 1 } } },
  { "$project": { "month": "$_id", "orders": 1, "_id": 0 } },
  { "$sort": { "month": 1 } }
]
```
The listing trend is the same pipeline on `listings`, with `$match` on `createdAt` only and the count named `listings`.

## 4. Listing status distribution — FR-ANALYTICS-03

```json
[
  { "$match": { "deletedAt": null } },
  { "$group": {
      "_id": null,
      "total": { "$sum": 1 },
      "active": { "$sum": { "$cond": [{ "$eq": ["$status", "approved"] }, 1, 0] } },
      "pending": { "$sum": { "$cond": [{ "$eq": ["$status", "pending"] }, 1, 0] } },
      "sold": { "$sum": { "$cond": [{ "$eq": ["$status", "sold"] }, 1, 0] } }
  } },
  { "$project": { "_id": 0 } }
]
```
`approved` is counted as "active" (Q-04). `total` also contains rejected listings.

## 5. Popular categories by listing count — FR-ANALYTICS-04

```json
[
  { "$match": { "status": "approved", "sellerIsBanned": false, "deletedAt": null } },
  { "$group": { "_id": "$categoryId", "listingCount": { "$sum": 1 } } },
  { "$lookup": { "from": "categories", "localField": "_id", "foreignField": "_id", "as": "category" } },
  { "$project": { "name": { "$first": "$category.name" }, "listingCount": 1, "_id": 0 } },
  { "$sort": { "listingCount": -1, "name": 1 } }
]
```
`$lookup` sides are both `ObjectId` ([overview.md](overview.md)).

## 6. Admin platform-wide statistics — FR-ANALYTICS-06 / FR-ADMIN-01

An aggregation reads one collection, so the service runs three pipelines in parallel and merges the results.

On `users` (gives `totalUsers` and `totalSellers` by status):

```json
[
  { "$group": {
      "_id": null,
      "totalUsers": { "$sum": 1 },
      "pending": { "$sum": { "$cond": [{ "$eq": ["$sellerStatus", "pending"] }, 1, 0] } },
      "approved": { "$sum": { "$cond": [{ "$eq": ["$sellerStatus", "approved"] }, 1, 0] } }
  } },
  { "$project": {
      "_id": 0,
      "totalUsers": 1,
      "totalSellers": { "total": { "$add": ["$pending", "$approved"] }, "pending": "$pending", "approved": "$approved" }
  } }
]
```
`totalUsers` is every account, also sellers and admins.

On `orders` (gives `totalOrders` and `totalRevenue`):

```json
[
  { "$match": { "paymentStatus": "paid" } },
  { "$group": {
      "_id": null,
      "count": { "$sum": 1 },
      "revenue": { "$sum": "$amount" },
      "pendingShipments": { "$sum": { "$cond": [{ "$eq": ["$status", "confirmed"] }, 1, 0] } }
  } }
]
```

On `listings` (gives `totalListings`): pipeline 4.

## 7. Pending application counts and approval trends — FR-ANALYTICS-07

```json
[
  { "$group": { "_id": "$status", "count": { "$sum": 1 } } },
  { "$project": { "status": "$_id", "count": 1, "_id": 0 } },
  { "$sort": { "count": -1, "status": 1 } }
]
```
Trend branch: `$match` `{ status: 'approved', reviewedAt: { $gte: "<12 months ago>" } }` → `$group` by `$dateToString` on `reviewedAt` → `$project` → `$sort`.

## 8. Seller trust score — FR-REVIEW-05

```json
[
  { "$match": { "sellerId": "<ObjectId>", "deletedAt": null } },
  { "$group": { "_id": "$sellerId", "averageRating": { "$avg": "$rating" }, "reviewCount": { "$sum": 1 } } },
  { "$project": { "averageRating": { "$round": ["$averageRating", 1] }, "reviewCount": 1, "_id": 0 } }
]
```
Computed on read for API-LISTING-03 and API-REVIEW-03; no `trustScore` field is stored (Q-09).

## 9. Testimonials — FR-REVIEW-06

```json
[
  { "$match": { "rating": { "$gte": 4 }, "deletedAt": null } },
  { "$sort": { "createdAt": -1 } },
  { "$limit": 6 },
  { "$lookup": { "from": "users", "localField": "reviewerId", "foreignField": "_id", "as": "reviewer" } },
  { "$project": { "comment": 1, "rating": 1, "name": { "$first": "$reviewer.name" } } }
]
```
Hidden on the home page when the result is empty (Q-20).

## 10. User dashboard overview — FR-ANALYTICS-08

```json
[
  { "$match": { "buyerId": "<ObjectId>" } },
  { "$group": { "_id": null, "totalOrders": { "$sum": 1 }, "amountSpent": { "$sum": { "$cond": [{ "$eq": ["$paymentStatus", "paid"] }, "$amount", 0] } } } },
  { "$project": { "_id": 0 } }
]
```
`totalOrders` counts every order the buyer placed, like the My Orders page; `amountSpent` only the paid ones. Wishlist count is the number of listings in `users.wishlist` that are not deleted and whose seller is not banned (Q-112), in the same response; recent orders/reviews use `$sort` + `$limit: 5` (Q-23); removed reviews are left out (Q-111).

## Stage coverage

| Operator | Used in pipelines |
|---|---|
| `$match` | 1, 2, 3, 4, 5, 6, 7 (trend), 8, 9, 10 |
| `$group` | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| `$project` | 1, 2, 3, 4, 5, 6 (users), 7, 8, 9, 10 |
| `$lookup` | 1 (orders branch), 5, 9 |
| `$sort` | 1, 2, 3, 5, 7, 9, 10 |

## Related docs

- [indexes.md](indexes.md)
- [../api/analytics.md](../api/analytics.md)
- [../requirements/functional-requirements.md](../requirements/functional-requirements.md)
