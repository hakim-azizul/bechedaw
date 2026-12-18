Purpose: Define motion and interaction patterns.

# Motion and interaction

## Motion
- Use Framer Motion/Motion sparingly: page section fade/slide-in (200-300ms), card hover lift (2-4px), dialog/toast transitions.
- No excessive parallax, no blocking animations.
- Respect `prefers-reduced-motion`: disable non-essential motion.

## Interaction patterns
- Primary CTA one per section.
- Destructive actions require AlertDialog confirmation (delete listing, cancel order, ban, remove listing, reject, refund action).
- Forms: inline validation on blur/submit; disable submit while pending; show success toast.
- Tables: row actions in dropdown/menu; bulk actions not required.
- Status changes reflected via refetch/revalidation after mutation.

## Related docs

- [design-tokens.md](design-tokens.md)
- [ux-states.md](ux-states.md)
- [components.md](components.md)
