Purpose: Track repair-and-Phase-4 progress so the task can be resumed safely.

# Repair progress

| Step | Scope | Status | Notes |
|---|---|---|---|
| 1 | Domain + requirements repair (Q-59..Q-67 applied) | DONE | State machines, BRs, FR/NFR, traceability, roles/security/API ownership codes updated for Q-59..Q-67. |
| 2 | Database repair | DONE | payments/orders/indexes/data-integrity/erd synced for Q-59..Q-66 (sessionId, refundError/refundReason/stripeRefundId/paymentIntentId, pending-order index, sessionId index, confirmation/ban tx, external-calls rule, TTL constant). |
| 3 | API + architecture repair, then API completeness | DONE | Q-68..Q-71 applied across API/architecture: payment-flow rewritten (payments.transactionId lookup, current-session expired rule, conditional confirmation tx, ERR_OWN_LISTING, retry-complete, banned-buyer cleanup); payments/orders/admin/endpoints-index/middleware/conventions/users/auth updated; added API-ADMIN-04 needs-attention + API-PAYMENT-07 refund-retry; deployment/env/auth-architecture/security updated (runtime/tx/rate-limit/raw-body, TTL/currency exponent, refresh/ban behavior). |
| 4 | Phase 4 (docs/product/ + docs/design/) | NOT STARTED |  |

## Last completed action

- STEP 3: Completed Q-68..Q-71 propagation and STEP 3 API+architecture repair. Checks: relative links broken=0; API IDs unique=83; BR IDs unique=75. Next: STEP 4 (replace docs/product and docs/design placeholders with full content).

## Related docs

- [prompts/01-repair-and-phase4.md](prompts/01-repair-and-phase4.md)
- [open-questions-and-assumptions.md](open-questions-and-assumptions.md)
- [../README.md](../README.md)