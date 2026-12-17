Purpose: Record the language and UI-library choices.

# ADR-009: TypeScript + ShadCN

- **Context:** The brief allows TypeScript/JavaScript and HeroUI/DaisyUI/ShadCN; a single choice was needed (Q-13, Q-28).
- **Decision:** TypeScript on client and server; ShadCN UI with Tailwind and Framer Motion.
- **Consequences:** Shared validation types across modules; consistent button/card styles via design tokens.
- **Alternatives:** JavaScript and HeroUI/DaisyUI (rejected by owner decisions).

## Related docs

- [../tech-stack.md](../tech-stack.md)
- [../../design/design-tokens.md](../../design/design-tokens.md)
