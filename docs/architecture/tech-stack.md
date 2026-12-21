Purpose: Record the pinned technology choices and the decisions that fix them.

# Tech stack

> Source: [`../requirements/original-brief.md`](../requirements/original-brief.md) §Tech Stack. Decisions: [`../planning/open-questions-and-assumptions.md`](../planning/open-questions-and-assumptions.md).

| Layer | Choice | Decision |
|---|---|---|
| Frontend framework | Next.js (App Router), pinned to 16.4.6: Windows Smart App Control blocks the unsigned compiler of 16.5.3 on the development machine, and versions before 16.4.5 have known vulnerabilities | Brief |
| UI library | ShadCN UI (official CLI, Radix base) + Tailwind CSS | Q-13 (ShadCN pinned) |
| Animation | Framer Motion / Motion | Brief |
| Carousel | Swiper (home hero only) | Q-117 |
| Language | TypeScript on client **and** server | Q-28 |
| Auth | BetterAuth + MongoDB adapter + JWT plugin | Brief, Q-29, Q-30 |
| Token verification in Express | `jose` with `createRemoteJWKSet` against BetterAuth JWKS | Q-12, Q-40, Challenge 3 |
| Backend | Express.js, modular pattern, TypeScript | Brief, Q-28 |
| Database | MongoDB Atlas (replica set required for transactions), native `mongodb` driver | Brief; Q-49, Q-42, Q-93 |
| ID type | `ObjectId` everywhere; JWT `sub` is its string form | Phase 2 ID decision |
| Payments | Stripe Checkout, test mode; backend callback + webhook | Q-13, Q-21; SSLCommerz not used |
| Currency | One config value: BDT, verified with Stripe | Q-32 |
| File storage | Cloudinary — public listing images, private NID documents | Q-11 |
| AI | Google Gemini API via backend proxy only | Brief Challenge 1 |
| Analytics | MongoDB aggregation pipelines | Brief Challenge 4 |

## Rejected alternatives

| Option | Why not |
|---|---|
| SSLCommerz | Q-13 pinned Stripe Checkout. |
| HeroUI / DaisyUI | Q-13 pinned ShadCN. |
| JavaScript-only | Q-28 pinned TypeScript. |
| JWT-role authorization | Q-40 requires DB-authoritative authorization. |
| Frontend `success_url` | Q-21 requires the backend callback to be primary. |
| Hard-delete listings | Q-46 requires soft delete. |

## Related docs

- [system-overview.md](system-overview.md)
- [environment-variables.md](environment-variables.md)
- [decisions/](decisions/)
