Purpose: Record that Express authorizes from DB values rather than the JWT role claim.

# ADR-003: DB-authoritative authorization

- **Context:** Approvals and bans change after a token is issued; a JWT role claim would be stale (Q-40).
- **Decision:** JWT carries `sub` and a short-lived `role` used only as a frontend routing hint. On every protected request Express reads `role`, `sellerStatus`, and `isBanned` from the DB by `sub` and authorizes from those values.
- **Consequences:** One extra read per request; ban/downgrade takes effect immediately; backend remains secure even if the client routes incorrectly.
- **Alternatives:** Authorize from JWT role (rejected: stale privileges).

## Related docs

- [../auth-architecture.md](../auth-architecture.md)
- [../../domain/business-rules.md](../../domain/business-rules.md)
