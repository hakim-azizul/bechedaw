Purpose: Define the `orders` collection fields, types, constraints, and an example document.

# Collection: `orders`

> Enums (`status`, `paymentStatus`, `refundRequest.status`, `deliveredBy`, `timeline[].byRole`) are defined in [`../../domain/state-machines.md`](../../domain/state-machines.md). All ids are `ObjectId` ([../overview.md](../overview.md)). Extension fields are marked.

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `buyerId` | ObjectId | Yes | — | No | Must differ from `sellerId` (Q-45). |
| `sellerId` | ObjectId | Yes | — | No | Listing owner; snapshot stores name. |
| `listingId` | ObjectId | Yes | — | No | Listing row persists via soft delete (Q-46). |
| `amount` | number | Yes | — | No | Always read from DB listing price; in v1 `amount === snapshot.price` (BR-ORDER-01). |
| `status` | enum | Yes | `pending` | No | Values in state-machines.md. |
| `paymentStatus` | enum | Yes | `unpaid` | No | Changes only on terminal outcomes (Q-55). |
| `shippingAddress` | string | Yes | — | No | Confirmed at checkout. |
| `createdAt` | Date | Yes | `now` | No | Server-set. |
| `updatedAt` | Date | Yes | `now` | No | Server-set. |
| `snapshot.title` | string | Yes | — | No | **Extension (Q-10):** copied from listing. |
| `snapshot.price` | number | Yes | — | No | **Extension (Q-10):** equals `amount` in v1. |
| `snapshot.image` | string (URL) | Yes | — | No | **Extension (Q-10):** first listing image. |
| `snapshot.sellerName` | string | Yes | — | No | **Extension (Q-10):** seller display name. |
| `timeline` | object[] | Yes | `[]` | No | **Extension (Q-16/B):** `{ status, at, byRole, byUserId, note }` per status change. |
| `deliveredBy` | enum \| null | No | `null` | No | **Extension (Q-16):** `buyer` or `seller`. |
| `deliveredAt` | Date \| null | No | `null` | No | **Extension (Q-16/Q-41):** starts the 3-day refund window. |
| `refundRequest.status` | enum \| null | No | `null` | No | **Extension (Q-08/Q-35):** values in state-machines.md. |
| `refundRequest.reason` | string \| null | No | `null` | No | **Extension (Q-08).** |
| `refundRequest.requestedAt` | Date \| null | No | `null` | No | **Extension (Q-08).** |
| `refundRequest.decidedAt` | Date \| null | No | `null` | No | **Extension (Q-08).** |
| `refundRequest.decidedBy` | ObjectId \| null | No | `null` | No | **Extension (Q-58/B):** admin who decided. |
| `refundRequest.adminNote` | string \| null | No | `null` | No | **Extension (Q-58/B):** decision explanation. |
| `refundRequest.refundError` | string \| null | No | `null` | No | **Extension (Q-61):** last Stripe refund failure; request stays `approved` and retryable. |
| `payUntil` | Date | No | *(omitted until set)* | No | **Extension (Q-107):** until when the buyer can pay: the Stripe session expiry, or at most 5 minutes after a cancelled payment. |
| `isPaying` | boolean | No | *(omitted until set)* | No | **Extension (Q-107):** `true` from opening Stripe's page until the buyer comes back without paying; internal, never returned. |
| `sessionId` | string | No | *(omitted until set)* | No | **Extension (Q-59/Q-60/Q-68):** CURRENT live Stripe Checkout Session id; never stored as `null`; lookup for callback/webhook uses `payments.transactionId` then `payments.orderId` (Q-68). |
| `expiresAt` | Date \| null | No | `null` | No | **Extension (Q-39/B):** order-level reservation expiry = Stripe session expiry + 5 min, or `payUntil` after a cancelled payment (Q-107); used with `status=pending` for lazy stale sweep. |
| `buyerContact.name` | string | Yes | — | No | **Extension (B):** copied at checkout; visible only to this order's seller and admin. |
| `buyerContact.phone` | string | Yes | — | No | **Extension (B):** same visibility rule. |
| `currency` | string | Yes | config value | No | **Extension (B/Q-32):** single config value, BDT. |

> ASSUMPTION: The snapshot, timeline, delivery metadata, refund subdocument, expiry, contact, and currency fields extend the brief. `buyerContact` is never exposed in buyer-to-buyer responses; only the order's seller and admin may read it.
> Invariant: `amount === snapshot.price` in v1 (no shipping fee, Q-10).

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439013",
  "buyerId": "507f1f77bcf86cd799439099",
  "sellerId": "507f1f77bcf86cd799439011",
  "listingId": "507f1f77bcf86cd799439012",
  "amount": 28500,
  "status": "delivered",
  "paymentStatus": "paid",
  "shippingAddress": "Road 12, Dhanmondi, Dhaka",
  "createdAt": "2026-02-11T09:00:00.000Z",
  "updatedAt": "2026-02-15T14:10:00.000Z",
  "snapshot": {
    "title": "Like-new iPhone 12",
    "price": 28500,
    "image": "https://res.cloudinary.com/demo/image/upload/listings/iphone12-1.jpg",
    "sellerName": "Amina Pre-Loved"
  },
  "timeline": [
    {
      "status": "pending",
      "at": "2026-02-11T09:00:00.000Z",
      "byRole": "buyer",
      "byUserId": "507f1f77bcf86cd799439099",
      "note": "Order created"
    },
    {
      "status": "confirmed",
      "at": "2026-02-11T09:04:00.000Z",
      "byRole": "system",
      "byUserId": null,
      "note": "Payment verified"
    },
    {
      "status": "shipped",
      "at": "2026-02-13T11:00:00.000Z",
      "byRole": "seller",
      "byUserId": "507f1f77bcf86cd799439011",
      "note": "Handed to courier"
    },
    {
      "status": "delivered",
      "at": "2026-02-15T14:10:00.000Z",
      "byRole": "seller",
      "byUserId": "507f1f77bcf86cd799439011",
      "note": "Marked by seller"
    }
  ],
  "deliveredBy": "seller",
  "deliveredAt": "2026-02-15T14:10:00.000Z",
  "refundRequest": {
    "status": "pending",
    "reason": "Item not as described",
    "requestedAt": "2026-02-16T08:00:00.000Z",
    "decidedAt": null,
    "decidedBy": null,
    "adminNote": null,
    "refundError": null
  },
  "expiresAt": "2026-02-11T09:35:00.000Z",
  "buyerContact": {
    "name": "Rahim Uddin",
    "phone": "+8801711000001"
  },
  "sessionId": "cs_test_a1b2c3",
  "currency": "bdt"
}
```

## Related docs

- [../overview.md](../overview.md)
- [../erd.md](../erd.md)
- [../data-integrity.md](../data-integrity.md)
- [payments.md](payments.md)
- [../../domain/state-machines.md](../../domain/state-machines.md)
