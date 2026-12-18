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
| Never invent | System prompt requires citations to real `listingId`s from context; if none match, answer that no matching listing exists |
| Categories/FAQ | Answer from a fixed platform-data allowlist derived from brief processes |
| Loading/errors | Frontend shows typing indicator; provider failure → friendly message + retry |
| Access | Guests and logged-in users; guests have a stricter per-IP limit (Q-85) |
| Public data filter | Context uses `status=approved`, `sellerIsBanned=false`, `deletedAt=null` |

## Related docs

- [../product/ai-assistant.md](../product/ai-assistant.md)
- [../api/ai-assistant.md](../api/ai-assistant.md)
- [security.md](security.md)
