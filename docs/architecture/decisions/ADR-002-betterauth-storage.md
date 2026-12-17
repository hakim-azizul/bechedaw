Purpose: Record how BetterAuth storage maps to the eight business collections.

# ADR-002: BetterAuth storage model

- **Context:** The brief lists `password` in `users` but mandates BetterAuth with the MongoDB adapter (Q-29).
- **Decision:** Configure the user model as `users`. Internal collections `session`, `account`, `verification`, `jwks` are not counted among the eight business collections. The password hash lives in `account`; `users.password` is not stored.
- **Consequences:** `users.md` retains the brief field name with a "not stored" note; auth internals are still persisted and backed up.
- **Alternatives:** Store the hash in `users.password` (rejected: bypasses BetterAuth's credential model).

## Related docs

- [../../database/collections/betterauth-internal.md](../../database/collections/betterauth-internal.md)
- [../auth-architecture.md](../auth-architecture.md)
