Purpose: Map each security threat to the concrete mitigation and the BR that enforces it.

# Security

| Threat | Mitigation | BR / FR |
|---|---|---|
| Price tampering | Final `amount` read from DB listing/order; client price ignored; snapshot stored | BR-ORDER-01, FR-PAY-05 |
| IDOR on orders/listings/reviews/applications | Ownership enforced inside query/filter by resource predicate; admin excepted; non-owner returns `404`, wrong role `403` (BR-SEC-04) | BR-SEC-04, FR-AUTH-07, BR-REVIEW-02 |
| Role escalation via payload | `role`/`sellerStatus` are `additionalFields.input=false`; strict validation rejects unknown keys; DB is authoritative | BR-AUTH-03, BR-AUTH-04, FR-AUTH-08, FR-AUTH-10 |
| Pending seller access | `sellerStatus=approved` required on every seller route and API | BR-AUTH-05, FR-AUTH-06 |
| Banned account access | DB `isBanned` checked each request; BetterAuth sessions revoked on ban; Next.js guards honor ban | BR-AUTH-06, BR-SEC-05, FR-ADMIN-13 |
| Duplicate payment / double confirmation | Callback + webhook idempotent; conditional confirmation tx; partial unique paid index; unique `transactionId` | BR-PAY-02, BR-PAY-08, BR-PAY-12, BR-PAY-15 |
| Webhook forgery | Verify `stripe-signature` against raw body; raw parser mounted before JSON parser | BR-PAY-07, FR-PAY-08 |
| Duplicate review | Unique `reviews.orderId` plus delivered-order guard | BR-REVIEW-01, FR-REVIEW-02 |
| XSS | Escape user text; no `dangerouslySetInnerHTML` on listings/reviews/AI output | NFR-SEC-07 |
| Upload abuse | Server MIME + size validation (`jpg/png/pdf`, <= 5 MB); documents private | BR-SELLER-04, NFR-SEC-08 |
| CORS | Allow only `CLIENT_ORIGIN`; no wildcard in production; no-Origin allowed; never throw 403 from CORS | NFR-SEC-09 |
| Rate limiting | Auth, checkout, AI, upload endpoints return `429`; MongoDB-backed/shared store in serverless (not in-memory) | NFR-SEC-10, NFR-SEC-21 |
| Secret leakage / error leakage | Keys in server env only; `.env.example` names only; central error handler hides stack traces in production | NFR-SEC-11, NFR-SEC-12, NFR-SEC-21 |
| NoSQL/operator injection | Strict validation, explicit query coercion, never pass raw `req.query` to Mongo filter | BR-SEC-01, NFR-SEC-03, NFR-SEC-21 |
| Self-purchase / stale checkout | `buyerId != sellerId`, listing approved, reservation holder check, seller/buyer not banned, amount/currency match | BR-ORDER-06, BR-ORDER-10, BR-ORDER-11, FR-ORDER-10, FR-PAY-12 |
| Admin lockout | Admin accounts cannot be banned, suspended, or demoted | BR-ADMIN-03, FR-ADMIN-10 |
| Ban propagation | `users.isBanned` and `listings.sellerIsBanned` updated in one transaction; after commit cancel affected pending orders (seller-owned and banned buyer-owned), expire sessions, revoke BetterAuth sessions | BR-ADMIN-01, BR-AUTH-06, BR-EXT-01, FR-ADMIN-13 |

## Error signaling

- `401` unauthenticated, `403` forbidden, `404` missing/non-owner, `409` invariant conflict, `422` validation, `429` rate limited, `500` unexpected with a friendly client message.
- Never expose stack traces, Stripe secrets, document URLs, or password hashes in responses.

## Related docs

- [auth-architecture.md](auth-architecture.md)
- [../api/payment-flow.md](../api/payment-flow.md)
- [../requirements/non-functional-requirements.md](../requirements/non-functional-requirements.md)
