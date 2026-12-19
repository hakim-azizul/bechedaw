# Bechedaw.com: agent instructions

Role-based marketplace for pre-owned goods. Stack: Next.js (App Router) + Express + MongoDB + BetterAuth (JWT/JWKS), Stripe, Cloudinary, Gemini. Language: TypeScript. UI: ShadCN + Tailwind.
Monorepo: `web/` (Next.js client role), `api/` (Express server role), `docs/` in one git repo (Q-76). `docs/` is the single source of truth.

## Current phase
Building, since 2026-12-18. Work through `docs/planning/task-breakdown.md` in commit order, one task at a time.
- Never run git commands that change anything. When a task is done: check it, set it to REVIEW in `docs/planning/progress-tracker.md`, stop, and give the exact `git add` / `git commit` command from `docs/planning/commit-plan.md`. Continue only after the owner replies "done" (Q-90).
- Never add a `Co-Authored-By` line to commit messages.
- Every commit command ends with `git push`, as its last line. The owner runs it.
- Every day ends with the production smoke test in `docs/planning/testing-plan.md`.
- Before giving any commit command: `npm run typecheck` in `api/` and `npm run build` in `web/` must both pass.
- Read the docs linked to a task before coding it.

## Live URLs
- Website: https://bechedaw-kappa.vercel.app
- API: https://bechedawserver.vercel.app
- Never test against any other domain. `bechedaw.com` belongs to someone else.

## Read order
1. `docs/README.md`
2. `docs/planning/open-questions-and-assumptions.md` (every ACCEPTED Q-ID is binding)
3. `docs/planning/progress-tracker.md` (what is done / next)
4. The row of the current task in `docs/planning/task-breakdown.md`
`docs/requirements/original-brief.md` is the authoritative brief. Read-only.

## Rules
- Keep the code simple and minimal: least code that meets the docs, no speculative abstractions, options or packages.
- Put a short comment above each Zod schema explaining what it validates (the owner is learning Zod).
- Single source of truth: enums and transitions only in `docs/domain/state-machines.md`; fields only in `docs/database/collections/`; endpoints only in `docs/api/`. Link, never restate.
- Stable IDs: FR-, NFR-, BR-, API-, TASK-, Q-. Keep `docs/requirements/traceability-matrix.md` in sync.
- Do not invent requirements. Anything beyond the brief is `> ASSUMPTION:` plus a Q-ID.
- Every file in `docs/` starts with `Purpose:` and ends with `## Related docs`. UTF-8, no BOM.
- Read each file once; apply all edits in few calls; do not re-read after editing.
- Check first, change only if missing or wrong (tasks may run more than once).
- Consistency checks must verify RELEVANCE, not just existence: read the linked FR/NFR text.
- After each step: IDs sequential, no dangling references, relative links resolve. Then print a short report and STOP.
- If code and docs disagree, or the brief is ambiguous: stop and ask me, then update the docs.
- Never print or store real secrets; use env var names only.