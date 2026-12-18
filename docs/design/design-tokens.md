Purpose: Define implementation tokens for color, type, spacing, radius, shadow, and layout.

# Design tokens

## Color tokens
Use CSS variables (ShadCN-compatible) mapped to [visual-identity.md](visual-identity.md).

| Token | Value |
|---|---|
| `--background` | #FAFAF7 |
| `--foreground` | #1F2A37 |
| `--card` | #FFFFFF |
| `--primary` | #0F766E |
| `--primary-hover` | #115E59 |
| `--primary-foreground` | #FFFFFF |
| `--secondary` | #F0FDFA |
| `--muted` | #F3F4F6 |
| `--muted-foreground` | #4B5563 |
| `--secondary-foreground` | #115E59 |
| `--brand-accent` | #C2410C (orange highlight) |
| `--accent` | #F3F4F6 (ShadCN's hover background in menus; not the orange highlight) |
| `--success` | #166534 |
| `--warning` | #B45309 |
| `--destructive` | #B91C1C |
| `--border`, `--input` | #E5E7EB |
| `--ring` | #0F766E |

## Typography
- Font families: heading `Plus Jakarta Sans`, body `Inter`, fallback sans.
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
- Durations: 150ms hover, 200-250ms enter/exit.
- Easing: standard ease-out.

## Related docs

- [visual-identity.md](visual-identity.md)
- [components.md](components.md)
- [../design/responsive-and-accessibility.md](responsive-and-accessibility.md)
