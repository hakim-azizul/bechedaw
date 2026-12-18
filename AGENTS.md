# Bechedaw.com: agent instructions

Role-based marketplace for pre-owned goods. Stack: Next.js (App Router) + Express + MongoDB + BetterAuth (JWT/JWKS), Stripe, Cloudinary, Gemini. Language: TypeScript. UI: ShadCN + Tailwind.
Monorepo: `web/` (Next.js client role), `api/` (Express server role), `docs/` in one git repo (Q-76). `docs/` is the single source of truth.

## Current phase
Documentation only. NO application code until I say so. No git commands. Never edit files outside `docs/` except AGENTS.md when asked.

## Read order
1. `docs/README.md`
2. `docs/planning/open-questions-and-assumptions.md` (every ACCEPTED Q-ID is binding)
3. `docs/planning/repair-progress.md` (what is done / next)
4. The task file I point you to in `docs/planning/prompts/`
`docs/requirements/original-brief.md` is the authoritative brief. Read-only.

## Rules
- Single source of truth: enums and transitions only in `docs/domain/state-machines.md`; fields only in `docs/database/collections/`; endpoints only in `docs/api/`. Link, never restate.
- Stable IDs: FR-, NFR-, BR-, API-, UI-, TASK-, Q-. Keep `docs/requirements/traceability-matrix.md` in sync.
- Do not invent requirements. Anything beyond the brief is `> ASSUMPTION:` plus a Q-ID.
- Every file starts with `Purpose:` and ends with `## Related docs`. UTF-8, no BOM.
- Read each file once; apply all edits in few calls; do not re-read after editing.
- Check first, change only if missing or wrong (tasks may run more than once).
- Consistency checks must verify RELEVANCE, not just existence: read the linked FR/NFR text.
- After each step: IDs sequential, no dangling references, relative links resolve. Then print a short report and STOP.
- If code and docs disagree, or the brief is ambiguous: stop and ask me, then update the docs.
- Never print or store real secrets; use env var names only.