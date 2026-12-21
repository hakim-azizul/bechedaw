Purpose: Define how Bechedaw Assistant calls Gemini safely through the backend and prevents invented data.

# AI architecture

```mermaid
flowchart LR
    UI["Chat UI (loading indicator)"] --> API["POST /api/ai/chat"]
    API --> Guard["optional auth + rate limit"]
    Guard --> Context["Build allowlisted context from DB"]
    Context --> DB[("listings, categories, reviews (safe fields only)")]
    API --> Gemini["Gemini API (server env key)"]
    Gemini --> API
    API --> UI
```

## Rules

| Rule | Implementation |
|---|---|
| Key backend-only | `GEMINI_API_KEY` in server env; no `NEXT_PUBLIC_*` AI key |
| All calls proxied | Browser never calls Google directly |
| Safe data only | Send `title`, `price`, `condition`, `location`, `categoryName`, `listingId`, `images`, review ratings; never password hashes, documents, payment responses, or private user data |
| Never invent | The model returns only `listingId`s from the context. The API accepts only ids it sent, reads those listings from the database again and drops every other id, so the shown title, price and availability are always real. If none match, the answer says so |
| Model | `gemini-3.5-flash-lite` through the Interactions API, with `gemini-3.1-flash-lite` as backup. A `503` is retried on the same model after 1 and 2 seconds; if it stays, or after a `429`, the backup is asked once; one call per message with the newest 200 available listings (Q-114) |
| Prompt injection | User text and listing titles are data. The prompt holds only public data and no secrets, and the model has no tools, so a successful trick reveals and changes nothing (Q-115) |
| Timeout | 25 seconds per try, then `502 ERR_AI_PROVIDER`. At most 4 tries, so about 103 seconds in the slowest case, below the function limit ([deployment.md](deployment.md)) |
| Categories/FAQ | Answer from a fixed platform-data allowlist derived from brief processes |
| Loading/errors | Frontend shows typing indicator; provider failure → friendly message + retry |
| Access | Guests and logged-in users; guests have a stricter per-IP limit (Q-85) |
| Public data filter | Context uses `status=approved`, `sellerIsBanned=false`, `deletedAt=null` |

## Related docs

- [../product/ai-assistant.md](../product/ai-assistant.md)
- [../api/ai-assistant.md](../api/ai-assistant.md)
- [security.md](security.md)
