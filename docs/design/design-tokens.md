Purpose: Define implementation tokens for color, type, spacing, radius, shadow, and layout.

# Design tokens

## Color tokens
Use CSS variables (ShadCN-compatible) mapped to [visual-identity.md](visual-identity.md).

| Token | Value |
|---|---|
| `--background` | #F6F1E7 (cream) |
| `--foreground` | #1F2A24 |
| `--card`, `--popover` | #FFFFFF |
| `--primary` | #2F4B3C (forest green) |
| `--primary-hover` | #243A2E |
| `--primary-foreground` | #FFFFFF |
| `--secondary` | #E4EADF (light sage surface) |
| `--secondary-foreground` | #2F4B3C |
| `--muted` | #EDE6D8 |
| `--muted-foreground` | #4A5A50 |
| `--brand-accent` | #E4683F (terracotta for icons and chart shapes; never text) |
| `--brand-accent-strong` | #B84A26 (terracotta text, and the `accent` button with white text) |
| `--sage` | #7B8F70 (chart shapes) |
| `--accent` | #EDE6D8 (ShadCN's hover background in menus; not the terracotta highlight) |
| `--success` | #166534 |
| `--warning` | #8A5A00 |
| `--destructive` | #B91C1C |
| `--border`, `--input` | #E2DBCC |
| `--ring` | #2F4B3C |

Charts: `--primary` for lines and bars; the listing status ring uses `--primary` (active), `--brand-accent` (pending) and `--sage` (sold). Contrast ratios are in [visual-identity.md](visual-identity.md) (Q-116).

## Typography
- Font families: heading `Fraunces` (serif fallback), body `Inter` (sans fallback).
- Sizes: `xs 12`, `sm 14`, `base 16`, `lg 18`, `xl 20`, `2xl 24`, `3xl 30`, `4xl 36`.
- Line heights: 1.25 headings, 1.5 body.

## Spacing / radius / shadow
- Spacing scale: 4/8/12/16/24/32/48/64 px.
- Radius: `sm 6px`, `md 10px` (buttons, form controls), `lg 14px` (cards, dialogs; `xl` has the same value), `full`.
- Shadows: `sm` subtle, `md` cards, none for dense tables.

## Layout
- Container max width: 1280px (content), 1440px shell.
- Grid: 12-col desktop, 8 tablet, 4 mobile.
- Card image aspect ratios: listing card `4:3` (`aspect-[4/3] object-cover`); category card `1:1` or `4:3` consistent per grid; avatar `1:1`.

## Motion
- Durations: 150-200ms hover and press, 200-400ms enter/exit (see [motion-and-interaction.md](motion-and-interaction.md)).
- Easing: standard ease-out; the assistant panel uses a spring with little bounce.

## Related docs

- [visual-identity.md](visual-identity.md)
- [components.md](components.md)
- [../design/responsive-and-accessibility.md](responsive-and-accessibility.md)
