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
| `--brand-accent-soft` | #F2A487 (light terracotta text on the dark green, 4.76:1; the home hero highlight, Q-129) |
| `--sage` | #7B8F70 (chart shapes) |
| `--accent` | #EDE6D8 (ShadCN's hover background in menus; not the terracotta highlight) |
| `--success` | #166534 |
| `--warning` | #8A5A00 |
| `--destructive` | #B91C1C |
| `--mustard`, `--teal`, `--coral`, `--plum` | Accent bases, plus `-tint` and `-ink` for each ([visual-identity.md](visual-identity.md), Q-122) |
| `--hero` | #FBEBDA (login and buy banners) |
| `--border`, `--input` | #E2DBCC |
| `--ring` | #2F4B3C |

Charts: `--primary` for lines and bars; the listing status ring uses `--primary` (active), `--brand-accent` (pending) and `--sage` (sold). Contrast ratios are in [visual-identity.md](visual-identity.md) (Q-116).

## Typography
- Font families: heading `Fraunces` (serif fallback), body `Inter` (sans fallback), wordmark only `Outfit` 700 (`font-logo`, Q-122).
- Type scale (Q-120, Q-128), as Tailwind classes in `web/app/globals.css`. Headings are Fraunces 600; the rest is Inter. Sizes are fluid (`clamp()`): they grow evenly from a 360 px screen to 1440 px and stay the same above.

| Class | Use | Size | Line height | Letter spacing |
|---|---|---|---|---|
| `text-h1` | Page title (one per page) | 36 px to 64 px | 1.12 | -0.02em |
| `text-h2` | Section title, dashboard page title, listing title | 28 px to 44 px | 1.2 | -0.015em |
| `text-h3` | Step, benefit and sub-section titles | 20 px to 28 px | 1.35 | -0.01em |
| `text-eyebrow` | Small uppercase label: footer column titles only (Inter 600) | 13 px | 1.2 | 0.08em |
| `text-base` / `text-lg` | Body / subtitle | 16 to 18 px / 18 to 20 px | 1.6 | 0 |
| `text-sm` | Small text only: meta, labels, badges and form hints, never paragraphs | 14 px | 1.5 | 0 |

- Body text is never below 16 px. Prose is at most about 70 characters wide (`max-w-prose`, set to 52ch, because a ch is the width of a zero). Headings use balanced line breaks.
- Section header: heading, subtitle and an optional link on the right, no eyebrow (Q-122); always left aligned (`web/components/section-header.tsx`).

## Spacing / radius / shadow
- Spacing scale: 4/8/12/16/24/32/48/64 px.
- Radius: `sm 6px`, `md 10px` (buttons, form controls), `lg 14px` (cards, dialogs; `xl` has the same value), `full`.
- Shadows: one resting `shadow-card` on every card (Q-120). Cards that are links (listing, category, dashboard stat) also lift 4 px with a larger soft shadow on hover; other cards do not move.

## Layout
- One page container (`page-container`): 1280 px wide (1360 px from a 1536 px screen, Q-128), side padding 16 px, 24 px from 640 px, 32 px from 1024 px; navbar, sections and footer all use it (Q-120).
- Section padding (`section-y`): 56 px top and bottom on phones, 96 px from 1024 px. A section title sits 40 px above its content.
- Section backgrounds on the home page take turns: cream (`--background`), white (`--card`), light sage (`--secondary`), and dark green (`--primary`) for the hero and the closing call to action. No decorative shapes or dot patterns, and no heavy gradients (Q-129).
- Terracotta is the one accent for primary actions: Start Selling is the solid `accent` button. On the dark green, the second action is a white outline button (Q-129).
- Browse, Categories and category pages open with the section header as their h1, on a light sage band.
- Grid: 12-col desktop, 8 tablet, 4 mobile.
- Card image aspect ratios: listing card `4:3` (`aspect-[4/3] object-cover`); category card `1:1` or `4:3` consistent per grid; avatar `1:1`.

## Motion
- Durations: 150-200ms hover and press, 200-400ms enter/exit (see [motion-and-interaction.md](motion-and-interaction.md)).
- Easing: standard ease-out; the assistant panel uses a spring with little bounce.

## Related docs

- [visual-identity.md](visual-identity.md)
- [components.md](components.md)
- [../design/responsive-and-accessibility.md](responsive-and-accessibility.md)
