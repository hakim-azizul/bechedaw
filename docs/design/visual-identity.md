Purpose: Define the approved Bechedaw.com visual identity (colors, type, logo).

# Visual identity

> Approved by the owner on 2026-12-18 (Q-87). Colors and heading font changed on 2026-12-21 (Q-116); type scale and Fraunces settings on 2026-12-23 (Q-120); logo and accent colors on 2026-12-23 (Q-122); logo refined on 2026-12-23 (Q-124). Changes need a new Q-ID.

## Brand direction
- Name feel: "Bechedaw" (buy/sell exchange) - friendly, trustworthy, local.
- Tone: warm, calm, practical; forest green, cream and terracotta.
- Must NOT resemble Bikroy, OLX, eBay, or Facebook Marketplace (no bright classifieds green, no eBay multicolor block logo, no Facebook blue). The green is a deep, muted forest green and the orange a soft terracotta.

## Color palette (hex) and contrast

Ratios follow WCAG 2.x. Text needs 4.5:1 (AA); icons, chart shapes and focus rings need 3:1.

| Token | Hex | Use | Contrast |
|---|---:|---|---|
| `brand-ink` (foreground) | #1F2A24 | Text | 14.84:1 on white, 13.18:1 on cream |
| `brand-primary` | #2F4B3C | Primary buttons, links, dark sections, logo mark and wordmark | white on it 9.58:1; on cream 8.51:1 |
| `brand-primary-dark` | #243A2E | Primary hover | white on it 12.21:1 |
| `brand-bg` | #F6F1E7 | Page background (cream) | - |
| `brand-surface` | #FFFFFF | Cards, navbar, footer, dialogs | - |
| `brand-accent` | #E4683F | Terracotta for icons (stars), chart shapes, badge borders. Never text | 3.31:1 on white (shapes only) |
| `brand-accent-strong` | #B84A26 | Terracotta text (".com", Featured badge) and calls to action with white text (Start Selling) | 5.19:1 on white, 4.61:1 on cream; white on it 5.19:1 |
| `sage-surface` (secondary) | #E4EADF | Quiet surfaces: hero, image placeholders, icon circles | ink 12.11:1, primary 7.81:1, muted text 5.97:1 on it |
| `sage` | #7B8F70 | Chart shapes ("Sold") | 3.50:1 on white |
| `brand-muted` | #4A5A50 | Secondary text | 7.32:1 on white, 6.50:1 on cream, 5.89:1 on #EDE6D8 |
| `brand-border` | #E2DBCC | Borders | - |
| `success` | #166534 | Success | 7.13:1 on white, 6.33:1 on cream |
| `warning` | #8A5A00 | Warning (ochre, so it differs from terracotta) | 5.93:1 on white, 5.27:1 on cream |
| `danger` | #B91C1C | Error/destructive | 6.47:1 on white, 5.45:1 on its 10% tint |

### Accent colors (Q-122)

Used on purpose: benefit icons, category captions, condition badges and the home hero. The base is for shapes only; text and icons on a tint use the ink.

| Accent | Base | Tint | Ink | Contrast |
|---|---:|---:|---:|---|
| `mustard` | #E0A526 | #FBF0D5 | #7A5300 | ink on tint 6.04:1 |
| `teal` | #2A7F7A | #DDEFEC | #1D625E | ink on tint 5.95:1, base on tint 3.99:1 |
| `coral` | #E26D5A | #FBE5DF | #A13A27 | ink on tint 5.52:1 |
| `plum` | #7D4A75 | #F1E4EE | #6A3862 | ink on tint 7.25:1 |
| `hero` | - | #FBEBDA | - | ink 12.72:1, muted text 6.27:1 on it |

On every tint `brand-ink` is at least 12.07:1 and `brand-muted` at least 5.95:1. Condition badges: New teal, Like new plum, Used mustard, Refurbished coral. Prices use `brand-accent-strong` (5.19:1 on white, 4.61:1 on cream).

Notes:
- The reference sage #A9B8A0 is too light for text or chart shapes (2.09:1 on white), so it is used only as the base of the light `sage-surface` tint and the darker `sage`.
- On a dark section (`brand-primary` background) the text is white (9.58:1) or white at 85% (7.86:1).
- Status badges always have text and an icon, so color is never the only signal.

## Typography
- Headings: "Fraunces" (600) - a free, warm serif, loaded with `next/font` with its `opsz`, `SOFT` and `WONK` axes. `SOFT` and `WONK` are 0 (no soft corners or leaning letters) and the optical size follows the font size (Q-120).
- Body/UI: "Inter" (400-500-600) - clear for dashboards/forms.
- Bangla fallback: "Noto Sans Bengali" (for future/localized content).
- Scale: one type scale for headings, body and small text, in [design-tokens.md](design-tokens.md).

## Logo (Q-122, Q-124)
- Mark "b-loop": a lowercase b whose bowl is an arrow going round and back into its shoulder: one person's item goes round to the next and gets a second life. Inspired by the idea of recycling, not the three-arrow symbol.
- Drawing: flat, round-ended 4.4 px strokes on a 32 px grid, no gradient, two colors: stem and bowl `brand-primary`, the arrow tip `brand-accent-strong` (4.61:1 on cream). One-color version: all white on terracotta (the Sell banner of the register page, Q-123).
- Small-size version for 32 px and below (navbar, footer, sidebar, receipts, favicon): the same drawing with a lighter (3.4 px), shorter arrowhead, so the tip stays an arrow and not a blob at that size (Q-124).
- Wordmark: `bechedaw` in lowercase, Outfit Bold (a geometric sans), slightly tight letter spacing, `brand-primary`; no ".com" in the logo.
- Usage: mark and wordmark on navbar, footer, dashboard sidebar and receipts (`web/components/layout/logo.tsx`); mark alone on the login and register banner (full size), and on a cream tile for `web/app/icon.svg` (small size) and `web/app/apple-icon.png` (full size).
- No marketplace-cart/bag cliché; no resemblance to existing marketplace logos.

## Iconography / illustration
- Lucide icons (consistent stroke).
- Simple line illustrations for empty states (no clutter).

## Footer social icon
- Use the **new X logo** (current X mark), not the old Twitter bird. Label as "X" with accessible name.

## Related docs

- [design-principles.md](design-principles.md)
- [design-tokens.md](design-tokens.md)
- [components.md](components.md)
