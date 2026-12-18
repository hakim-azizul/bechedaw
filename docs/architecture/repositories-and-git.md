Purpose: Define the single monorepo layout, branching, and Conventional Commit rules that satisfy the grading checklist (amended by Q-76).

# Repositories & Git

> **Amended by Q-76:** one monorepo replaces the earlier two-repository assumption. "Client" and "server" below are role labels only; paths are `web/` and `api/`.

## Monorepo layout (Q-76)

```text
bechedaw/                  # ONE git repository (workspace root)
  AGENTS.md
  README.md
  .gitignore
  docs/
  web/                     # client role: Next.js App Router + ShadCN UI + Tailwind
    .env.local             # real values, never committed
    .env.example           # committed
    .gitignore
  api/                     # server role: Express + MongoDB
    .env                 # real values, never committed
    .env.example           # committed
    .gitignore
```

- `web/` and `api/` are plain folders (no nested `.git`); never run `git init` inside them.
- `create-next-app` must not leave a nested `.git` inside `web/`.

## Commit rules

- Minimum: **>= 32 meaningful code commits total** across the repository (organizer-confirmed deviation from the brief's 20+12; Q-76). Target: 40+ for margin.
- Docs-only commits do not count toward the 32.
- Conventional Commits with scope: `feat(web): ...`, `feat(api): ...`, `fix(web): ...`, `fix(api): ...`, `docs: ...`, `chore: ...`.
- One meaningful change per commit; each commit touches one area where practical.
- Spread commits over the project timeline (not batched at the end).
- Count code commits with: `git log --oneline -- web api`.

## .gitignore rules (Q-76)

- `api/.gitignore`: `node_modules/`, `dist/`, `.env`, `.env.*`, `!.env.example`, `*.log`
- `web/.gitignore`: create-next-app default plus `!.env.example` (because `.env*` patterns match `.env.example`).
- Root `.gitignore`: keeps `.env`, `.env.*`, `node_modules/` and does **not** list `web/` or `api/`.

## Working method (Q-90)

1. The agent finishes one task and checks it locally.
2. The agent updates [../planning/progress-tracker.md](../planning/progress-tracker.md), stops, and gives the exact `git add` and `git commit` commands from [../planning/commit-plan.md](../planning/commit-plan.md).
3. The owner reviews, runs them, and replies "done".
4. Only then does the next task start. The agent never runs git.

## Branching / hygiene

- `main` stays deployable.
- One task = one commit on `main`, pushed at least at the end of every day because Vercel deploys from `main`.
- No secrets or real `.env` files committed; only `.env.example` files.

## Related docs

- [../planning/commit-plan.md](../planning/commit-plan.md)
- [../planning/roadmap.md](../planning/roadmap.md)
- [../requirements/grading-checklist.md](../requirements/grading-checklist.md)
- [../planning/open-questions-and-assumptions.md](../planning/open-questions-and-assumptions.md)
