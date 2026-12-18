Purpose: Define the Bechedaw Assistant endpoints, including the backend-only Gemini proxy and safe-data rule.

# AI assistant endpoints

> Architecture: [`../architecture/ai-architecture.md`](../architecture/ai-architecture.md). Never invent listings (brief Challenge 1).

## API-AI-01 — `POST /api/ai/chat`

| Item | Detail |
|---|---|
| Auth | Public with `optionalAuth` (Q-85). Rate limited (`429`): per user when logged in, stricter per IP for guests |
| Request | `{ "message": string, "conversationId?" }` |
| Validation | `message` 1–1000 chars; no direct provider key from client; prompt injection treated as untrusted text |
| Success | `200 { "reply": string, "listings": [{ "listingId", "title", "price", "condition", "location" }], "loading": false }` — every `listingId` must resolve to a real approved, non-banned, non-deleted listing |
| Errors | `400 ERR_EMPTY_MESSAGE`, `429 ERR_RATE_LIMIT`, `502 ERR_AI_PROVIDER` with friendly retry message |
| FR · BR | FR-AI-01, FR-AI-02, FR-AI-03, FR-AI-04, FR-AI-05, FR-AI-06, FR-AI-07 · NFR-SEC-12 |

Safe context sent to Gemini: `title`, `price`, `condition`, `location`, `categoryName`, `listingId`, `images`, review ratings only from `{ status:'approved', sellerIsBanned:false, deletedAt:null }`. Never sent: password hashes, documents, payment responses, private user data.

## API-AI-02 — `GET /api/ai/categories`

| Item | Detail |
|---|---|
| Auth | Public with `optionalAuth` (Q-85) |
| Request | none |
| Success | `200 [{ "name", "description", "conditionGuide" }]` from active categories and fixed platform FAQ copy |
| Errors | `429 ERR_RATE_LIMIT` |
| FR · BR | FR-AI-03, FR-AI-07 |

## Error handling

Provider timeout or error → friendly message plus retry action, no blank screen; frontend shows a typing indicator while pending (FR-AI-06).

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [../product/ai-assistant.md](../product/ai-assistant.md)
- [security.md](../architecture/security.md) — see [`../architecture/security.md`](../architecture/security.md)
