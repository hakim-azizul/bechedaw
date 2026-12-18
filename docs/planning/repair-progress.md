Purpose: Track repair-and-Phase-4 progress so the task can be resumed safely.

# Repair progress

| Step | Scope | Status | Notes |
|---|---|---|---|
| 1 | Domain + requirements repair (Q-59..Q-67 applied) | DONE | State machines, BRs, FR/NFR, traceability, roles/security/API ownership codes updated for Q-59..Q-67. |
| 2 | Database repair | DONE | payments/orders/indexes/data-integrity/erd synced for Q-59..Q-66 (sessionId, refundError/refundReason/stripeRefundId/paymentIntentId, pending-order index, sessionId index, confirmation/ban tx, external-calls rule, TTL constant). |
| 3 | API + architecture repair, then API completeness | NOT STARTED |  |
| 4 | Phase 4 (docs/product/ + docs/design/) | NOT STARTED |  |

## Last completed action

- STEP 2: Completed database repair. Added payment/order extension fields, orders.sessionId, orders.refundRequest.refundError, partial unique pending-order index, orders.sessionId index, confirmation/ban transactions, external-calls-never-in-DB-tx rule, CHECKOUT_SESSION_TTL_MIN=31, shared money helper note, null-reservation re-read, stale-before-reserve. Next: STEP 3.

## Related docs

- [prompts/01-repair-and-phase4.md](prompts/01-repair-and-phase4.md)
- [open-questions-and-assumptions.md](open-questions-and-assumptions.md)
- [../README.md](../README.md)
