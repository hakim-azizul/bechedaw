Purpose: Define responsive behavior and accessibility requirements.

# Responsive and accessibility

## Breakpoints
- Mobile: <640px
- Tablet: 640-1023px
- Desktop: >=1024px
- Wide: >=1280px

## Responsive rules
- Navbar becomes hamburger menu on mobile.
- Listing/category grids: 1 col mobile, 2 tablet, 3-4 desktop.
- Dashboard sidebar becomes drawer on mobile.
- Tables: on mobile render stacked cards or horizontal scroll with sticky key column; actions remain reachable.
- Checkout: single column mobile, two-column desktop.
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
