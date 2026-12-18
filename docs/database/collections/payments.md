Purpose: Define the `payments` collection fields, types, constraints, and an example document.

# Collection: `payments`

> Enums (`status`, `method`) are defined in [`../../domain/state-machines.md`](../../domain/state-machines.md). All ids are `ObjectId` ([../overview.md](../overview.md)). Extension fields are marked.

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `orderId` | ObjectId | Yes | — | No | References `orders._id`; partial unique index on paid records (Q-43). |
| `transactionId` | string | Yes | server-generated | Yes | Stripe Checkout Session id (`session.id`); unique for every attempt (BR-PAY-01). |
| `amount` | number | Yes | — | No | Major units; read from DB order/listing, never client (Q-10). |
| `method` | enum | Yes | `stripe` | No | Values in state-machines.md; pinned by Q-13/Q-21. |
| `status` | enum | Yes | `pending` | No | Values in state-machines.md; `failed` is terminal (Q-43). |
| `gatewayResponse` | object | No | `{}` | No | Raw Stripe session/event metadata (no secrets). |
| `gatewayResponse.paymentIntentId` | string \| null | No | `null` | No | **Extension (Q-60/Q-73):** Stripe PaymentIntent id; may be null at session creation and is read from retrieved session at callback/webhook time then stored. `charge.refunded` locates payment via this field. |
| `refundError` | string \| null | No | `null` | No | **Extension (Q-61):** last refund failure message/code for admin needs-attention/retry. |
| `refundAttempts` | number | No | `0` | No | **Extension (Q-73):** incremented on each Stripe refund create attempt; used with `refund-<paymentId>-<attemptN>` after listing existing refunds. |
| `refundReason` | string \| null | No | `null` | No | **Extension (Q-60):** e.g. `duplicate_payment` for paid-index duplicate auto-refund. |
| `stripeRefundId` | string \| null | No | `null` | No | **Extension (Q-61):** Stripe refund id when a refund succeeds. |
| `createdAt` | Date | Yes | `now` | No | Server-set. |

> One record per payment attempt; a retry creates a new row. The `pending` row is created together with the Stripe session (Q-60). Confirmation is a conditional update `{ transactionId, status:'pending' } -> paid` (null = already handled). A partial unique index on `orderId` where `status=paid` enforces "at most one successful payment per order" (Q-43, BR-PAY-08).

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439014",
  "orderId": "507f1f77bcf86cd799439013",
  "transactionId": "cs_test_a1b2c3",
  "amount": 28500,
  "method": "stripe",
  "status": "paid",
  "gatewayResponse": {
    "sessionId": "cs_test_a1b2c3",
    "paymentIntentId": "pi_test_4Dk8",
    "currency": "bdt"
  },
  "refundError": null,
  "refundReason": null,
  "stripeRefundId": null,
  "createdAt": "2026-02-11T09:02:00.000Z"
}
```

Currency is illustrative and provisional (Q-32 OPEN).

## Related docs

- [../overview.md](../overview.md)
- [../indexes.md](../indexes.md)
- [../../api/payment-flow.md](../../api/payment-flow.md)
- [orders.md](orders.md)
