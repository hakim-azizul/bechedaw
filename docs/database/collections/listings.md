Purpose: Define the `listings` collection fields, types, constraints, and an example document.

# Collection: `listings`

> Enums (`status`, `condition`) are defined in [`../../domain/state-machines.md`](../../domain/state-machines.md). All ids are `ObjectId` ([../overview.md](../overview.md)). Extension fields are marked.

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `title` | string | Yes | — | No | Validated on server. |
| `description` | string | Yes | — | No | Searched with `title` by escaped regex (Q-57). |
| `images` | string[] (URLs) | Yes | `[]` | No | Brief notation `images[]`; public Cloudinary URLs; validated `jpg/png`, ≤ 5 MB. |
| `price` | number | Yes | — | No | Major units; currency from single config (Q-32). |
| `categoryId` | ObjectId | Yes | — | No | References `categories._id`. |
| `condition` | enum | Yes | — | No | Values in state-machines.md. |
| `location` | string | Yes | — | No | Filter field. |
| `sellerId` | ObjectId | Yes | — | No | References `users._id`. |
| `status` | enum | Yes | `pending` | No | Values in state-machines.md; `active` is a reporting alias (Q-04). |
| `isFeatured` | boolean | Yes | `false` | No | Admin-controlled (Q-25). |
| `views` | number | Yes | `0` | No | Popularity sort. |
| `createdAt` | Date | Yes | `now` | No | Server-set. |
| `updatedAt` | Date | Yes | `now` | No | Server-set. |
| `reservedBy` | ObjectId \| null | No | `null` | No | **Extension (Q-06/Q-39):** buyer holding the reservation. |
| `reservedUntil` | Date \| null | No | `null` | No | **Extension (Q-06/Q-39):** same time as `orders.expiresAt` of the pending order; lazily compared to `now`. |
| `deletedAt` | Date \| null | No | `null` | No | **Extension (Q-46):** soft delete; public queries require `null`. |
| `rejectionReason` | string \| null | No | `null` | No | **Extension (Q-47):** set on rejection, cleared on resubmit. |
| `sellerIsBanned` | boolean | Yes | `false` | No | **Extension (Phase 2 requirement 1):** synced from `users.isBanned` on ban/unban; enables single-collection public search. |

> ASSUMPTION: The five extension fields are not in the brief's `listings` field list. They are required by Q-06/Q-39, Q-46, Q-47, and the Phase 2 ban-denormalization decision.

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439012",
  "title": "Like-new iPhone 12",
  "description": "128 GB, original box, battery health 92%",
  "images": ["https://res.cloudinary.com/demo/image/upload/listings/iphone12-1.jpg"],
  "price": 28500,
  "categoryId": "507f191e810c19729de860ea",
  "condition": "like-new",
  "location": "Dhaka",
  "sellerId": "507f1f77bcf86cd799439011",
  "status": "approved",
  "isFeatured": true,
  "views": 143,
  "createdAt": "2026-02-01T10:00:00.000Z",
  "updatedAt": "2026-02-10T08:20:00.000Z",
  "reservedBy": null,
  "reservedUntil": null,
  "deletedAt": null,
  "rejectionReason": null,
  "sellerIsBanned": false
}
```

## Related docs

- [../overview.md](../overview.md)
- [../data-integrity.md](../data-integrity.md)
- [../indexes.md](../indexes.md)
- [../../domain/state-machines.md](../../domain/state-machines.md)
