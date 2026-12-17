Purpose: Describe BetterAuth's internal collections and their relationship to the eight business collections (Q-29).

# Internal auth collections (not business collections)

> Decision Q-29: the BetterAuth user model is named `users`; `session`, `account`, `verification`, and `jwks` are **internal auth collections** and are not counted among the eight business collections. Enums: none. IDs follow [../overview.md](../overview.md) (`ObjectId`).

| Collection | Purpose | Key fields | Counted in 8? |
|---|---|---|---|
| `session` | Active login sessions | `_id`, `userId` (ObjectId), `token`, `expiresAt`, `createdAt` | No |
| `account` | Credential and social accounts; **password hash lives here** | `_id`, `userId` (ObjectId), `provider`, `providerAccountId`, `password` (hash), `createdAt` | No |
| `verification` | Email/token verification records | `_id`, `identifier`, `value`, `expiresAt` | No |
| `jwks` | Signing keys for the BetterAuth JWT plugin | `_id`, `publicKey`, `privateKey`, `createdAt` | No |

## ID conversion

- BetterAuth issues string ids internally; the MongoDB adapter maps them to `users._id` as `ObjectId` at the storage boundary.
- `JWT.sub` is the string form of the user `ObjectId`; `resolveUser` in the Express auth service converts it with `new ObjectId(sub)` before any query.
- `$lookup` requires identical types on both sides; all `userId` fields above are `ObjectId`.

> ASSUMPTION: Field names for internal collections follow BetterAuth's documented adapter model and must be verified against the installed adapter version at build time; logged as a risk in [`../../planning/risks.md`](../../planning/risks.md).

## Related docs

- [../overview.md](../overview.md)
- [users.md](users.md)
- [../../architecture/auth-architecture.md](../../architecture/auth-architecture.md)
