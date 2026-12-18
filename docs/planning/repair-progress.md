Purpose: Track repair-and-Phase-4 progress so the task can be resumed safely.

# Repair progress

| Step | Scope | Status | Notes |
|---|---|---|---|
| 1 | Domain + requirements repair (Q-59..Q-67 applied) | DONE | State machines, BRs, FR/NFR, traceability, roles/security/API ownership codes updated for Q-59..Q-67. |
| 2 | Database repair | DONE | payments/orders/indexes/data-integrity/erd synced for Q-59..Q-66. |
| 3 | API + architecture repair, then API completeness | DONE | Q-68..Q-75 applied. |
| 4 | Phase 4 (docs/product/ + docs/design/) | DONE | Product/design placeholders replaced with full docs. |
| 5 | Monorepo + sitemap/routing fixes (Q-76..Q-80) | DONE | Q-76 monorepo applied; Q-77..Q-80 routing/sitemap/category-slug/page-behavior/open-redirect rules applied. |
| 6 | Sitemap refinements (Q-82) | DONE | Q-82 applied (optionalAuth listing detail, view-count rule, payment-success real-status verification/poll, banned UX, become-seller redirect, shared shell, register intent hint). Q-81 was not provided in this run. |

## Last completed action

- Q-82 applied: open-questions updated (Q-82 ACCEPTED, A-item assumptions logged); middleware optionalAuth; listing detail API/collection/FR updated; payment-success/ux/sitemap/frontend/dashboard docs updated; endpoints-index updated. Link check 0 broken.

## Related docs

- [prompts/01-repair-and-phase4.md](prompts/01-repair-and-phase4.md)
- [open-questions-and-assumptions.md](open-questions-and-assumptions.md)
- [../README.md](../README.md)