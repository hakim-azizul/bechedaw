Purpose: Define responsive behavior and accessibility requirements.

# Responsive and accessibility

## Breakpoints
- Mobile: <640px
- Tablet: 640-1023px
- Desktop: >=1024px
- Wide: >=1280px
- Extra wide: >=1536px (the page container grows to 1360 px)

## Responsive rules
- Navbar becomes hamburger menu on mobile.
- Listing/category grids: 1 col mobile, 2 tablet, 3-4 desktop.
- Dashboard sidebar becomes drawer on mobile.
- Tables: on mobile render stacked cards or horizontal scroll with sticky key column; actions remain reachable.
- Checkout: single column mobile, two-column desktop.
- Type is fluid (Q-128): headings and body grow with the screen from 360 px to 1440 px ([design-tokens.md](design-tokens.md#typography)). Body text is never below 16 px, prose is at most about 70 characters wide, and no page scrolls sideways.
- On touch screens (`pointer: coarse`) every link, button and form control is at least 44 × 44 px; links inside running text, radio buttons, checkboxes and switches keep their size, and the carousel dots keep their look with a 44 px tap area.
- Images use fixed aspect ratios (`aspect-[4/3]` for listings) with `object-cover`.

## Accessibility
- WCAG AA contrast target for text/UI (see [visual-identity.md](visual-identity.md)).
- Keyboard navigable: nav, dialogs, dropdowns, forms, tables actions.
- Visible focus ring (`--ring`).
- Labels for all inputs; error messages linked to fields.
- Semantic headings and landmarks (`header`, `main`, `nav`, `footer`).
- Icons with accessible names; X logo labeled "X".
- Status not color-only (badge text/icon).
- `prefers-reduced-motion` respected.
- Images have alt text; decorative images `alt=""`.

## Related docs

- [visual-identity.md](visual-identity.md)
- [components.md](components.md)
- [../requirements/non-functional-requirements.md](../requirements/non-functional-requirements.md)
