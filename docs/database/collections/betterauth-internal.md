Purpose: Describe BetterAuth's internal collections and their relationship to the eight business collections (Q-29).

# Internal auth collections (not business collections)

> Decision Q-29: the BetterAuth user model is named `users`; `session`, `account`, `verification`, and `jwks` are **internal auth collections** and are not counted among the eight business collections. Enums: none. IDs follow [../overview.md](../overview.md) (`ObjectId`).

| Collection | Purpose | Key fields | Counted in 8? |
|---|---|---|---|
| `session` | Active login sessions | `_id`, `userId` (ObjectId), `token`, `expiresAt`, `ipAddress`, `userAgent`, `createdAt`, `updatedAt` | No |
| `account` | Credential and social accounts; **password hash lives here** | `_id`, `userId` (ObjectId), `providerId` (`credential`), `accountId`, `password` (hash), `createdAt`, `updatedAt` | No |
| `verification` | Email/token verification records | `_id`, `identifier`, `value`, `expiresAt` | No |
| `jwks` | Signing keys for the BetterAuth JWT plugin | `_id`, `publicKey`, `privateKey` (encrypted with `BETTER_AUTH_SECRET`), `alg`, `crv`, `createdAt` | No |

## ID conversion

- BetterAuth issues string ids internally; the MongoDB adapter maps them to `users._id` as `ObjectId` at the storage boundary.
- `JWT.sub` is the string form of the user `ObjectId`; `resolveUser` in the Express auth service converts it with `new ObjectId(sub)` before any query.
- `$lookup` requires identical types on both sides; all `userId` fields above are `ObjectId`.

> Field names and `ObjectId` types were verified against BetterAuth 1.7.30 on 2026-12-18 (TASK-S-12). The adapter creates the indexes of these collections and the unique `users.email` index by itself. Related risk: [`../../planning/risks.md`](../../planning/risks.md).

## Related docs

- [../overview.md](../overview.md)
- [users.md](users.md)
- [../../architecture/auth-architecture.md](../../architecture/auth-architecture.md)
