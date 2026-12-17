Purpose: Define the two repositories, branching, and Conventional Commit rules that satisfy the grading checklist.

# Repositories & Git

| Repository | Contents | Commit minimum |
|---|---|---|
| `client` | Next.js app, tests, client `.env.example` | 20 meaningful commits |
| `server` | Express API, models, tests, server `.env.example` | 12 meaningful commits |

## Rules

- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `perf:`, `build:`.
- One meaningful change per commit; see [`../planning/commit-plan.md`](../planning/commit-plan.md) for the ordered list.
- No secrets or `.env` files committed; only `.env.example`.
- `docs/` is the source of truth. If code and docs disagree, stop, ask the owner, then update the docs (root `AGENTS.md`).
- Long-running work uses feature branches merged via PR; main branch is deployable at all times.

## Related docs

- [../planning/commit-plan.md](../planning/commit-plan.md)
- [../planning/roadmap.md](../planning/roadmap.md)
- [README.md](../README.md)
