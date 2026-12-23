Purpose: Define the Bechedaw Assistant endpoints, including the backend-only Gemini proxy and safe-data rule.

# AI assistant endpoints

> Architecture: [`../architecture/ai-architecture.md`](../architecture/ai-architecture.md). Never invent listings (brief Challenge 1).

## API-AI-01 — `POST /api/ai/chat`

| Item | Detail |
|---|---|
| Auth | Public with `optionalAuth` (Q-85). Rate limited (`429`): per user when logged in, stricter per IP for guests |
| Request | `{ "message": string, "history?": [{ "role": "user" \| "assistant", "text": string }] }`; `history` is the chat before this message, oldest first, so that a follow-up question is understood (Q-114) |
| Validation | `message` 1–500 chars; `history` at most 6 messages of at most 500 chars, data only because the browser sends it; no direct provider key from client; prompt injection treated as untrusted text |
| Success | `200 { "reply": string, "listings": [{ "listingId", "title", "price", "condition", "location", "image", "isAlternative": boolean }] }`; `image` is the first listing photo (Q-126). At most 6 exact matches, or at most 3 alternatives (`isAlternative: true`) when nothing matches exactly (Q-115). `reply` is plain text: show it as text, never as HTML. All their fields are read from the database after the model has answered; ids that were not sent to the model, or are not available any more, are dropped, and then `reply` is replaced by a fixed English sentence (Q-114) |
| Errors | `400 ERR_EMPTY_MESSAGE`, `422 ERR_VALIDATION` (too long or unknown field), `429 ERR_RATE_LIMIT`, `502 ERR_AI_PROVIDER` with friendly retry message |
| FR · BR | FR-AI-01, FR-AI-02, FR-AI-03, FR-AI-04, FR-AI-05, FR-AI-06, FR-AI-07 · NFR-SEC-12 |

Safe context sent to Gemini: `title`, `price`, `condition`, `location`, `categoryName`, `listingId` only from `{ status:'approved', sellerIsBanned:false, deletedAt:null }` and not reserved, plus active categories and fixed help text. `images` and review ratings are safe too, but are not sent because nothing needs them (the first image is only added to the response, after the model has answered). Never sent: password hashes, documents, payment responses, private user data.

## API-AI-02 — `GET /api/ai/categories`

| Item | Detail |
|---|---|
| Auth | Public with `optionalAuth` (Q-85) |
| Request | none |
| Success | `200 [{ "name", "description", "conditionGuide" }]` from active categories and fixed platform FAQ copy |
| Errors | `429 ERR_RATE_LIMIT` |
| FR · BR | FR-AI-03, FR-AI-07 |

## Error handling

Provider timeout or error, or a missing or invalid key → friendly message plus retry action, no blank screen; frontend shows a typing indicator while pending (FR-AI-06).

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [../product/ai-assistant.md](../product/ai-assistant.md)
- [security.md](../architecture/security.md) — see [`../architecture/security.md`](../architecture/security.md)
