Purpose: Outline every Challenge 4 and dashboard aggregation pipeline, naming each stage and the field it produces.

# Aggregation pipelines

> All statistics are computed on the backend (Challenge 4); the client renders values only. Enums are defined in [`../domain/state-machines.md`](../domain/state-machines.md). "Active" means `status=approved` (Q-04). Recent = latest 5 and trends = last 12 months (Q-23). Seller-facing order lists/counts exclude `pending` (unpaid); revenue and order counters count only paid, non-refunded payments (Q-71g, BR-ORDER-15).

## 1. Per-seller totals — FR-ANALYTICS-01

```json
[
  { "$match": { "sellerId": "<ObjectId>", "deletedAt": null } },
  { "$group": { "_id": "$status", "count": { "$sum": 1 } } },
  { "$project": { "status": "$_id", "count": 1, "_id": 0 } }
]
```
Plus an orders branch: `$match` `{ sellerId, status: { $ne: "pending" } }` for seller-facing counts/lists → `$group` by `status`; revenue via payments/orders where `paymentStatus: "paid"` (exclude refunded) → `$sum amount`; `$lookup` from `users` for buyer info, `$sort` `{ createdAt: -1 }`, `$limit: 5` for recent orders. `active` count is the `approved` bucket.

## 2. Monthly revenue trends — FR-ANALYTICS-02

```json
[
  { "$match": { "paymentStatus": "paid", "status": { "$in": ["confirmed", "shipped", "delivered"] } } },
  { "$group": { "_id": { "$dateToString": { "format": "%Y-%m", "date": "$createdAt" } }, "revenue": { "$sum": "$amount" } } },
  { "$project": { "month": "$_id", "revenue": 1, "_id": 0 } },
  { "$sort": { "month": 1 } },
  { "$limit": 12 }
]
```
Seller variant adds `sellerId` to `$match`; admin variant aggregates all orders.

## 3. Monthly order trends — FR-ANALYTICS-05

```json
[
  { "$match": { "createdAt": { "$gte": "<12 months ago>" } } },
  { "$group": { "_id": { "$dateToString": { "format": "%Y-%m", "date": "$createdAt" } }, "orders": { "$sum": 1 } } },
  { "$project": { "month": "$_id", "orders": 1, "_id": 0 } },
  { "$sort": { "month": 1 } }
]
```

## 4. Listing status distribution — FR-ANALYTICS-03

```json
[
  { "$match": { "deletedAt": null } },
  { "$group": { "_id": "$status", "count": { "$sum": 1 } } },
  { "$project": { "status": "$_id", "count": 1, "_id": 0 } },
  { "$sort": { "count": -1 } }
]
```
The `approved` bucket is displayed as "active" in dashboards (Q-04).

## 5. Popular categories by listing count — FR-ANALYTICS-04

```json
[
  { "$match": { "status": "approved", "sellerIsBanned": false, "deletedAt": null } },
  { "$group": { "_id": "$categoryId", "listingCount": { "$sum": 1 } } },
  { "$lookup": { "from": "categories", "localField": "_id", "foreignField": "_id", "as": "category" } },
  { "$project": { "name": { "$first": "$category.name" }, "listingCount": 1, "_id": 0 } },
  { "$sort": { "listingCount": -1 } }
]
```
`$lookup` sides are both `ObjectId` ([overview.md](overview.md)).

## 6. Admin platform-wide statistics — FR-ANALYTICS-06 / FR-ADMIN-01

```json
[
  { "$facet": {
      "users": [ { "$group": { "_id": "$role", "count": { "$sum": 1 } } } ],
      "sellers": [ { "$match": { "role": "seller" } }, { "$group": { "_id": "$sellerStatus", "count": { "$sum": 1 } } } ],
      "listings": [ { "$match": { "deletedAt": null } }, { "$group": { "_id": "$status", "count": { "$sum": 1 } } } ],
      "orders": [ { "$match": { "status": { "$ne": "pending" } } }, { "$group": { "_id": null, "count": { "$sum": 1 }, "revenue": { "$sum": { "$cond": [{ "$eq": ["$paymentStatus", "paid"] }, "$amount", 0] } } } } ]
  } },
  { "$project": { "totalUsers": 1, "totalSellers": 1, "totalListings": 1, "totalOrders": 1, "totalRevenue": 1 } }
]
```

## 7. Pending application counts and approval trends — FR-ANALYTICS-07

```json
[
  { "$group": { "_id": "$status", "count": { "$sum": 1 } } },
  { "$project": { "status": "$_id", "count": 1, "_id": 0 } },
  { "$sort": { "count": -1 } }
]
```
Trend branch: `$match` `{ status: 'approved', reviewedAt: { $gte: "<12 months ago>" } }` → `$group` by `$dateToString` on `reviewedAt` → `$project` → `$sort`.

## 8. Seller trust score — FR-REVIEW-05

```json
[
  { "$match": { "sellerId": "<ObjectId>" } },
  { "$group": { "_id": "$sellerId", "averageRating": { "$avg": "$rating" }, "reviewCount": { "$sum": 1 } } },
  { "$project": { "averageRating": { "$round": ["$averageRating", 1] }, "reviewCount": 1, "_id": 0 } }
]
```
Computed on read; no `trustScore` field is stored (Q-09).

## 9. Testimonials — FR-REVIEW-06

```json
[
  { "$match": { "rating": { "$gte": 4 } } },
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
  { "$project": { "totalOrders": 1, "amountSpent": 1 } }
]
```
Wishlist count uses `$size` on `users.wishlist` in the same response; recent orders/reviews use `$sort` + `$limit: 5` (Q-23).

## Stage coverage

| Operator | Used in pipelines |
|---|---|
| `$match` | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| `$group` | 1, 2, 3, 4, 5, 6, 7, 8, 10 |
| `$project` | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| `$lookup` | 1 (orders branch), 5, 9 |
| `$sort` | 1, 2, 3, 4, 5, 7, 9, 10 |

## Related docs

- [indexes.md](indexes.md)
- [../api/analytics.md](../api/analytics.md)
- [../requirements/functional-requirements.md](../requirements/functional-requirements.md)
