Purpose: Serve as the single index and convention reference for every Bechedaw.com planning document.

# Bechedaw.com — Documentation index

> **Source of truth:** [`requirements/original-brief.md`](requirements/original-brief.md) is authoritative and read-only. These docs are the build-time source of truth. If code and docs disagree, stop and ask the owner, then update the docs.
> Open decisions are tracked in [`planning/open-questions-and-assumptions.md`](planning/open-questions-and-assumptions.md); anything not in the brief is marked `> ASSUMPTION: <one-line reason>` and logged there.

## Reading order

1. Root `AGENTS.md`
2. This file
3. `requirements/original-brief.md` (read once, never edit)
4. `planning/open-questions-and-assumptions.md`
5. `requirements/` → `domain/` → `database/` → `architecture/` → `api/` → `product/` → `design/` → `planning/` (remaining files)

## Document index

Status: ✅ created · ⬜ planned.

### requirements/

- ✅ [original-brief.md](requirements/original-brief.md) — authoritative input, read-only
- ✅ [functional-requirements.md](requirements/functional-requirements.md) — FR-IDs by module
- ✅ [non-functional-requirements.md](requirements/non-functional-requirements.md) — NFR-IDs
- ✅ [grading-checklist.md](requirements/grading-checklist.md) — "100% marks" checklist
- ✅ [deployment-requirements.md](requirements/deployment-requirements.md)
- ✅ [optional-features.md](requirements/optional-features.md) — unmarked extras
- ✅ [traceability-matrix.md](requirements/traceability-matrix.md)

### domain/

- ✅ [glossary.md](domain/glossary.md)
- ✅ [roles-and-permissions.md](domain/roles-and-permissions.md) — RBAC matrix
- ✅ [state-machines.md](domain/state-machines.md) — **sole owner of all enums/statuses**
- ✅ [business-rules.md](domain/business-rules.md) — BR-IDs

### database/

- ✅ [overview.md](database/overview.md)
- ✅ [erd.md](database/erd.md)
- ✅ [collections/users.md](database/collections/users.md) — **sole owner of field lists**
- ✅ [collections/categories.md](database/collections/categories.md)
- ✅ [collections/listings.md](database/collections/listings.md)
- ✅ [collections/orders.md](database/collections/orders.md)
- ✅ [collections/payments.md](database/collections/payments.md)
- ✅ [collections/reviews.md](database/collections/reviews.md)
- ✅ [collections/notifications.md](database/collections/notifications.md)
- ✅ [collections/seller-applications.md](database/collections/seller-applications.md)
- ✅ [indexes.md](database/indexes.md)
- ✅ [aggregation-pipelines.md](database/aggregation-pipelines.md)
- ✅ [data-integrity.md](database/data-integrity.md)
- ✅ [seed-data.md](database/seed-data.md)

### architecture/

- ✅ [system-overview.md](architecture/system-overview.md)
- ✅ [tech-stack.md](architecture/tech-stack.md)
- ✅ [frontend-architecture.md](architecture/frontend-architecture.md)
- ✅ [backend-architecture.md](architecture/backend-architecture.md)
- ✅ [auth-architecture.md](architecture/auth-architecture.md)
- ✅ [security.md](architecture/security.md)
- ✅ [ai-architecture.md](architecture/ai-architecture.md)
- ✅ [environment-variables.md](architecture/environment-variables.md)
- ✅ [deployment.md](architecture/deployment.md)
- ✅ [repositories-and-git.md](architecture/repositories-and-git.md)
- ✅ `architecture/decisions/ADR-NNN-*.md` — one per major decision

### api/

- ✅ [conventions.md](api/conventions.md)
- ✅ [endpoints-index.md](api/endpoints-index.md) — **sole owner of endpoint inventory**
- ✅ [middleware.md](api/middleware.md)
- ✅ [payment-flow.md](api/payment-flow.md)
- ✅ [auth.md](api/auth.md)
- ✅ [users.md](api/users.md)
- ✅ [seller-applications.md](api/seller-applications.md)
- ✅ [categories.md](api/categories.md)
- ✅ [listings.md](api/listings.md) — **sole owner of Challenge 2 query mapping**
- ✅ [orders.md](api/orders.md)
- ✅ [payments.md](api/payments.md)
- ✅ [reviews.md](api/reviews.md)
- ✅ [wishlist.md](api/wishlist.md)
- ✅ [notifications.md](api/notifications.md)
- ✅ [admin.md](api/admin.md)
- ✅ [analytics.md](api/analytics.md)
- ✅ [ai-assistant.md](api/ai-assistant.md)
- ✅ [uploads.md](api/uploads.md)

### product/

- ✅ [overview.md](product/overview.md)
- ✅ [roles-and-personas.md](product/roles-and-personas.md)
- ✅ [user-journeys.md](product/user-journeys.md)
- ✅ [sitemap-and-pages.md](product/sitemap-and-pages.md) — **sole owner of route inventory**
- ✅ [home-page-spec.md](product/home-page-spec.md)
- ✅ [dashboards-spec.md](product/dashboards-spec.md)
- ✅ [notifications.md](product/notifications.md)
- ✅ [ai-assistant.md](product/ai-assistant.md)

### design/

- ✅ [design-principles.md](design/design-principles.md)
- ✅ [visual-identity.md](design/visual-identity.md)
- ✅ [design-tokens.md](design/design-tokens.md)
- ✅ [components.md](design/components.md)
- ✅ [page-layouts.md](design/page-layouts.md)
- ✅ [dashboard-layouts.md](design/dashboard-layouts.md)
- ✅ [motion-and-interaction.md](design/motion-and-interaction.md)
- ✅ [ux-states.md](design/ux-states.md)
- ✅ [responsive-and-accessibility.md](design/responsive-and-accessibility.md)

### planning/

- ✅ [open-questions-and-assumptions.md](planning/open-questions-and-assumptions.md)
- ✅ [roadmap.md](planning/roadmap.md)
- ✅ [task-breakdown.md](planning/task-breakdown.md)
- ✅ [commit-plan.md](planning/commit-plan.md)
- ✅ [testing-plan.md](planning/testing-plan.md)
- ✅ [deployment-checklist.md](planning/deployment-checklist.md)
- ✅ [risks.md](planning/risks.md)
- ✅ [progress-tracker.md](planning/progress-tracker.md) — task status during the build
- ✅ [repair-progress.md](planning/repair-progress.md) — documentation repair log

## ID conventions

IDs are stable, unique, and never reused or renumbered. Format: `<TYPE>-<MODULE|AREA>-<NN>` (two digits, assigned sequentially per prefix).

| Type | Meaning | Example |
|---|---|---|
| `FR` | Functional requirement | `FR-AUTH-01` |
| `NFR` | Non-functional requirement | `NFR-SEC-01` |
| `BR` | Business rule / invariant | `BR-PAY-03` |
| `API` | Endpoint | `API-LISTING-07` |
| `UI` | Page or shared UI region | `UI-NAV-01` |
| `TASK-C` | Client task | `TASK-C-01` |
| `TASK-S` | Server task | `TASK-S-01` |
| `Q` | Open question / assumption | `Q-01` |

### Module / area codes

| Code | Scope |
|---|---|
| `AUTH` | Registration, login, sessions, JWT, RBAC |
| `SELLER` | Seller applications, approval, promotion, suspension |
| `LIST` | Listings and categories |
| `SEARCH` | Search, filters, sorting, pagination |
| `ORDER` | Orders and fulfillment |
| `PAY` | Payments, gateway callbacks, refunds |
| `REVIEW` | Reviews and ratings |
| `NOTIF` | Notifications and toasts |
| `ADMIN` | Admin-only management surfaces |
| `AI` | Bechedaw Assistant |
| `ANALYTICS` | Aggregation-based dashboards |
| `DATA` | Data-integrity invariants |
| `SEC` | Security NFRs |
| `PERF` | Performance NFRs |
| `REL` | Reliability NFRs |
| `UX` | Usability NFRs |
| `COMPAT` | Responsive / browser compatibility NFRs |
| `OPS` | Deployment and operations NFRs |

API resource codes (used after `API-`): `AUTH`, `USER`, `SELLERAPP`, `CATEGORY`, `LISTING`, `ORDER`, `PAYMENT`, `REVIEW`, `WISHLIST`, `NOTIF`, `ADMIN`, `ANALYTICS`, `AI`, `UPLOAD`. A retired API-ID stays in the index marked RETIRED.

UI page codes (used after `UI-`): `HOME`, `BROWSE`, `DETAIL`, `CATEGORY`, `ABOUT`, `CONTACT`, `LOGIN`, `REGISTER`, `BECOME`, `DASH-USER`, `DASH-SELLER`, `DASH-ADMIN`, `NAV`, `FOOT`, `CHECKOUT`, `NOTFOUND`, `UNAUTHORIZED`, `TERMS`.

## Cross-reference rules

| Artifact | Defined exactly in | All other files |
|---|---|---|
| Enum values / statuses / state machines | `domain/state-machines.md` | Link to it; do not restate values |
| Field names, types, defaults | `database/collections/<name>.md` | Link to it; do not restate the table |
| Endpoints, methods, paths | `api/<resource>.md` (indexed in `api/endpoints-index.md`) | Link by API-ID |
| Routes / pages | `product/sitemap-and-pages.md` | Link by UI-ID |
| Business invariants | `domain/business-rules.md` | Reference by BR-ID |
| Open decisions / assumptions | `planning/open-questions-and-assumptions.md` | Reference by Q-ID and carry `> ASSUMPTION:` where relied upon |

## File conventions

- First line of every file: `Purpose: <one-line purpose>`.
- Last section of every file: `## Related docs` with relative links.
- Use tables over prose; use Mermaid for ERD, state machines, sequences, and flowcharts.
- Markdown only; no application code in `docs/`.
- Verbatim brief statements must match the brief exactly. Contradictions are logged as `Q-NN`, never silently resolved.
- Create nothing outside `docs/` except root `AGENTS.md`.

## Related docs

- [original brief](requirements/original-brief.md)
- [open questions & assumptions](planning/open-questions-and-assumptions.md)
