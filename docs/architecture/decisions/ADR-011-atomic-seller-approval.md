Purpose: Record that seller approval and promotion are single atomic transactions.

# ADR-011: Atomic seller approval/promotion

- **Context:** A half-approved account (application approved but user not promoted, or notification missing) would break the single review queue (Q-49).
- **Decision:** Approval requires target `status=pending` AND `nidOrDocument != null`; application update, user role/`sellerStatus` update, and notification insert happen in one MongoDB transaction on an Atlas replica set. Promotion closes an open pending application as `approved` or creates an approved record in the same transaction. A partial unique index prevents multiple pending applications per user.
- **Consequences:** Atlas replica set is mandatory; concurrent stale approvals return `409`.
- **Alternatives:** Independent writes with application-level checks (rejected: race conditions).

## Related docs

- [../../database/data-integrity.md](../../database/data-integrity.md)
- [../../domain/business-rules.md](../../domain/business-rules.md)
