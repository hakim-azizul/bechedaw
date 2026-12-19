Purpose: Define the `reviews` collection fields, types, constraints, and an example document.

# Collection: `reviews`

> All ids are `ObjectId` ([../overview.md](../overview.md)). No enums beyond the numeric rating range (1–5) defined in the brief and used by [`../../domain/business-rules.md`](../../domain/business-rules.md).

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `orderId` | ObjectId | Yes | — | Yes | One review per delivered order (BR-REVIEW-01); unique index. |
| `reviewerId` | ObjectId | Yes | — | No | Buyer of the order; IDOR guard. |
| `sellerId` | ObjectId | Yes | — | No | Reviewed seller. |
| `listingId` | ObjectId | Yes | — | No | Listing row persists via soft delete (Q-46). |
| `rating` | number (integer 1–5) | Yes | — | No | Validated client and server. |
| `comment` | string | Yes | — | No | Escaped on render. |
| `createdAt` | Date | Yes | `now` | No | Server-set. |
| `deletedAt` | Date \| null | No | `null` | No | **Extension (Q-111):** set when an admin removes the review; every list, the trust score and the testimonials require `null`. The row keeps its `orderId`, so the order cannot be reviewed again. |

> Reviews remain valid after a listing is soft-deleted because the listing row persists and the order snapshot is authoritative (Q-10, Q-46).

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439015",
  "orderId": "507f1f77bcf86cd799439013",
  "reviewerId": "507f1f77bcf86cd799439099",
  "sellerId": "507f1f77bcf86cd799439011",
  "listingId": "507f1f77bcf86cd799439012",
  "rating": 5,
  "comment": "Exactly as described, smooth handover.",
  "createdAt": "2026-02-16T10:00:00.000Z",
  "deletedAt": null
}
```

## Related docs

- [../overview.md](../overview.md)
- [../indexes.md](../indexes.md)
- [../aggregation-pipelines.md](../aggregation-pipelines.md)
- [orders.md](orders.md)
