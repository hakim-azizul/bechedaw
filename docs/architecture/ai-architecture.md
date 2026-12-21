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
| Model | `gemini-3.5-flash-lite` through the Interactions API, with `gemini-3.1-flash-lite` as backup. A `503` is retried on the same model after 1 and 2 seconds, as long as enough time is left; if it stays, or after a `429` or a timeout, the backup is asked once; one call per message with the newest 200 available listings (Q-114) |
| Prompt injection | User text, the chat history and listing titles are data. The history comes from the browser and can be forged, so it is sent as JSON in the input, never in the instructions. The prompt holds only public data and no secrets, and the model has no tools, so a successful trick reveals and changes nothing (Q-115) |
| Timeout | 10 seconds per try and 30 seconds for all tries together, then `502 ERR_AI_PROVIDER`. This is below the function limit ([deployment.md](deployment.md)) |
| Chat history | The browser sends the last 6 messages with every question, so any model can continue the chat. Nothing is stored: not in our database, and not at Google (`store: false`) (Q-114) |
| Categories/FAQ | Answer from a fixed platform-data allowlist derived from brief processes |
| Loading/errors | Frontend shows typing indicator; provider failure → friendly message + retry |
| Access | Guests and logged-in users; guests have a stricter per-IP limit (Q-85) |
| Public data filter | Context uses `status=approved`, `sellerIsBanned=false`, `deletedAt=null` |

## Related docs

- [../product/ai-assistant.md](../product/ai-assistant.md)
- [../api/ai-assistant.md](../api/ai-assistant.md)
- [security.md](security.md)
