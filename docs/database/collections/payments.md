Purpose: Define the `payments` collection fields, types, constraints, and an example document.

# Collection: `payments`

> Enums (`status`, `method`) are defined in [`../../domain/state-machines.md`](../../domain/state-machines.md). All ids are `ObjectId` ([../overview.md](../overview.md)).

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `orderId` | ObjectId | Yes | — | No | References `orders._id`; partial unique index on paid records (Q-43). |
| `transactionId` | string | Yes | server-generated | Yes | Unique for every payment (brief §Payment Requirements). |
| `amount` | number | Yes | — | No | Major units; read from DB order/listing, never client (Q-10). |
| `method` | enum | Yes | `stripe` | No | Values in state-machines.md; pinned by Q-13/Q-21. |
| `status` | enum | Yes | `pending` | No | Values in state-machines.md; `failed` is terminal (Q-43). |
| `gatewayResponse` | object | No | `{}` | No | Raw Stripe session/event metadata (no secrets). |
| `createdAt` | Date | Yes | `now` | No | Server-set. |

> One record per payment attempt; a retry creates a new row. A partial unique index on `orderId` where `status=paid` enforces "at most one successful payment per order" (Q-43, BR-PAY-08).

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439014",
  "orderId": "507f1f77bcf86cd799439013",
  "transactionId": "ch_test_3Qx9aB2eZvKYlo2C",
  "amount": 28500,
  "method": "stripe",
  "status": "paid",
  "gatewayResponse": {
    "sessionId": "cs_test_a1b2c3",
    "paymentIntent": "pi_test_4Dk8",
    "currency": "bdt"
  },
  "createdAt": "2026-02-11T09:02:00.000Z"
}
```

Currency is illustrative and provisional (Q-32 OPEN).

## Related docs

- [../overview.md](../overview.md)
- [../indexes.md](../indexes.md)
- [../../api/payment-flow.md](../../api/payment-flow.md)
- [orders.md](orders.md)
