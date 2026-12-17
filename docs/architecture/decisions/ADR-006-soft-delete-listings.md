Purpose: Record that listing deletion is a soft delete preserving history.

# ADR-006: Soft-delete listings

- **Context:** The brief requires deleting listings without affecting historical orders; reviews and dashboards still reference them (Q-46).
- **Decision:** Deletion sets `deletedAt`; the row is never removed. Deletion is blocked while a reservation or an order in `pending | confirmed | shipped` exists; `sold` listings are read-only. Public queries require `deletedAt: null`.
- **Consequences:** Rows accumulate; indexes include `deletedAt`; snapshots remain authoritative.
- **Alternatives:** Hard delete with snapshots only (rejected: breaks reviews and listing references).

## Related docs

- [../../database/collections/listings.md](../../database/collections/listings.md)
- [../../database/data-integrity.md](../../database/data-integrity.md)
