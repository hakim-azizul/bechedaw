Purpose: Map each security threat to the concrete mitigation and the BR that enforces it.

# Security

| Threat | Mitigation | BR / FR |
|---|---|---|
| Price tampering | Final `amount` read from DB listing/order; client price ignored; snapshot stored | BR-ORDER-01, FR-PAY-05 |
| IDOR on orders/listings/reviews/applications | Ownership enforced inside query filter by `buyerId`/`sellerId`/`reviewerId`/`userId`; admin excepted; non-owner returns `404`, wrong role `403` (BR-SEC-04) | BR-REVIEW-02, FR-AUTH-07, BR-SEC-04 |
| Role escalation via payload | `role`/`sellerStatus` are `additionalFields.input=false`; server derives from intent; DB is authoritative | BR-AUTH-03, BR-AUTH-04, FR-AUTH-08, FR-AUTH-10 |
| Pending seller access | `sellerStatus=approved` required on every seller route and API | BR-AUTH-05, FR-AUTH-06 |
| Duplicate payment | Callback + webhook idempotent; partial unique index on paid payments; unique `transactionId` | BR-PAY-02, BR-PAY-08 |
| Webhook forgery | Verify `stripe-signature` against raw body; raw parser mounted before JSON parser | BR-PAY-07, FR-PAY-08 |
| Duplicate review | Unique `reviews.orderId` plus delivered-order guard | BR-REVIEW-01, FR-REVIEW-02 |
| XSS | Escape user text; no `dangerouslySetInnerHTML` on listings/reviews/AI output | NFR-SEC-07 |
| Upload abuse | Server MIME + size validation (`jpg/png/pdf`, ≤ 5 MB); documents private | BR-SELLER-04, NFR-SEC-08 |
| CORS | Allow only `CLIENT_ORIGIN`; no wildcard in production | NFR-SEC-09 |
| Rate limiting | Auth, checkout, and AI endpoints return `429` | NFR-SEC-10 |
| Secret leakage | All keys in server env; `.env.example` names only; no client bundle secrets | NFR-SEC-11, NFR-SEC-12 |
| Self-purchase / stale checkout | `buyerId != sellerId`, listing approved, not reserved by other, seller not banned | BR-ORDER-06, FR-ORDER-10 |
| Admin lockout | Admin accounts cannot be banned, suspended, or demoted | BR-ADMIN-03, FR-ADMIN-10 |
| Ban propagation | `users.isBanned` and `listings.sellerIsBanned` updated in one transaction | BR-ADMIN-01, Phase 2 requirement 1 |

## Error signaling

- `401` unauthenticated, `403` forbidden, `404` missing, `409` invariant conflict, `422` validation, `429` rate limited, `500` unexpected with a friendly client message.
- Never expose stack traces, Stripe secrets, document URLs, or password hashes in responses.

## Related docs

- [auth-architecture.md](auth-architecture.md)
- [../api/payment-flow.md](../api/payment-flow.md)
- [../requirements/non-functional-requirements.md](../requirements/non-functional-requirements.md)
