Purpose: Define the `notifications` collection fields, types, constraints, and an example document.

# Collection: `notifications`

> Collection #7 added by Q-01; UI bell/dropdown by Q-34. `type` enum values are defined in [`../../domain/state-machines.md#enum-registry`](../../domain/state-machines.md#enum-registry). All ids are `ObjectId` ([../overview.md](../overview.md)).
> The brief names this collection only implicitly (through its Notifications section), so its field list is an extension.

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `userId` | ObjectId | Yes | — | No | Recipient (`users._id`). |
| `type` | enum | Yes | — | No | Values in state-machines.md. |
| `title` | string | Yes | — | No | Short display label. |
| `message` | string | Yes | — | No | Human-readable detail. |
| `isRead` | boolean | Yes | `false` | No | Drives unread count. |
| `relatedId` | ObjectId \| null | No | `null` | No | Listing/application/order id for deep link. |
| `createdAt` | Date | Yes | `now` | No | Server-set; compound index with `userId`/`isRead`. |

> ASSUMPTION: Every field above extends the brief because no notification field list is provided; the values mirror the five required triggers plus listing/application decisions.

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439016",
  "userId": "507f1f77bcf86cd799439011",
  "type": "order_placed",
  "title": "New order received",
  "message": "Buyer placed an order for Like-new iPhone 12.",
  "isRead": false,
  "relatedId": "507f1f77bcf86cd799439013",
  "createdAt": "2026-02-11T09:01:00.000Z"
}
```

## Related docs

- [../overview.md](../overview.md)
- [../indexes.md](../indexes.md)
- [../../product/notifications.md](../../product/notifications.md)
