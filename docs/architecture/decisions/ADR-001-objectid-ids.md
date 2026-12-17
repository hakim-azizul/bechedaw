Purpose: Record the decision to use MongoDB `ObjectId` as the single ID type for every collection and reference.

# ADR-001: ObjectId everywhere

- **Context:** BetterAuth may expose string ids, while MongoDB `$lookup` requires identical types on both sides; mixed types cause cast errors.
- **Decision:** All collection `_id` fields and all reference fields are `ObjectId`. JWT `sub` is a string; the Express auth service converts it with `new ObjectId(sub)` before queries.
- **Consequences:** Joins work without casts; one conversion point to test. Adapter behavior must be verified against the installed version at build time (see [`../../planning/risks.md`](../../planning/risks.md)).
- **Alternatives:** String ids everywhere (rejected: joins and native ObjectId tooling), mixed types (rejected: cast errors).

## Related docs

- [../../database/overview.md](../../database/overview.md)
- [../auth-architecture.md](../auth-architecture.md)
