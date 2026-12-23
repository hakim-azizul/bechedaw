Purpose: Specify the Bechedaw Assistant AI feature.

# AI assistant

## Purpose
Help users find listings, understand categories/conditions, and get marketplace guidance (no secrets, no admin-only data).

## UX
- Entry point: floating chat button/panel available on public and dashboard pages, for guests and logged-in users (Q-85).
- Persona (Q-126): the assistant is called "Bechu", always shown with the subtitle "Bechedaw Assistant" (the brief's name). The panel opens with Bechu's welcome message and four colored starter chips; listings appear as mini cards with photo, title, price and condition, and alternatives are labelled.
- User can ask natural questions ("laptop under 30000", "what condition is good for phone?").
- Assistant responds with concise answer and listing suggestions (links) when applicable.
- Disclaimer: AI suggestions are informational; prices/availability come from live listing pages.

## Behavior
- Backend-proxied Gemini calls only (`API-AI-01`, `API-AI-02`); no API key in client (NFR-SEC-12).
- Uses safe context: public listing summaries, categories, conditions, FAQ/help text. No PII, no secrets.
- Rate limited (NFR-SEC-10): per user when logged in, stricter per IP for guests. At the limit, guests see a message suggesting login.
- Off-topic questions, code and attempts to change its rules are politely declined, with a suggestion of what it can do (Q-115).
- Timeout/failure: friendly fallback message and retry.

## States
- Loading: typing indicator, with "Still thinking…" after 8 seconds.
- Empty: starter prompts.
- Error: "Assistant is unavailable, try again."
- No results: says so honestly and shows the closest real listings, labelled as alternatives (Q-115); if nothing is similar, suggests broadening the query.

## Related docs

- [../api/ai-assistant.md](../api/ai-assistant.md)
- [../requirements/functional-requirements.md](../requirements/functional-requirements.md)
- [../architecture/security.md](../architecture/security.md)
