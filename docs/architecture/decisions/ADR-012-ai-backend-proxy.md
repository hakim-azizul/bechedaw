Purpose: Record that all AI calls go through the backend with an allowlisted data context.

# ADR-012: AI backend proxy

- **Context:** Challenge 1 requires Gemini integration but forbids client keys and invented listings (brief §Security Requirements).
- **Decision:** Browser calls `POST /api/ai/chat`; Express builds context from approved, non-banned, non-deleted listings and categories using safe fields only, calls Gemini with a server-env key, and validates returned listing ids against the DB before display.
- **Consequences:** No provider key in the client bundle; facts are grounded in platform data; rate limiting applies.
- **Alternatives:** Direct client-to-Gemini calls (rejected: key exposure and unverifiable data).

## Related docs

- [../ai-architecture.md](../ai-architecture.md)
- [../../product/ai-assistant.md](../../product/ai-assistant.md)
