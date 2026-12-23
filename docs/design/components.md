Purpose: Specify reusable UI components and their states.

# Components

## Core components (ShadCN-based)

Components come from the official ShadCN CLI (`web/components.json`, Radix base) and live in `web/components/ui`. Add each one with the CLI when a task first needs it. Own changes are limited to the theme tokens, 40px control height, corners, the primary hover color, and the badge variants `success`, `warning` and `featured`. A loading button is a disabled button with a `Spinner` inside.

| Component | Spec | States |
|---|---|---|
| Button | Primary/secondary/outline/destructive/ghost; min height 40px; icon+label | default, hover, focus, loading, disabled |
| Input/Textarea/Select | Label, helper, error text; 40px control height | default, focus, error, disabled |
| Card | Rounded surface (14 px), border and one `shadow-card` (Q-120), consistent padding | default, hover (only cards that are links) |
| Section header | Eyebrow, heading, subtitle, optional link; left aligned; also the h1 of a page header band ([design-tokens.md](design-tokens.md)) | default, on the dark band |
| Listing card | Image `aspect-[4/3] object-cover`, title 2-line clamp, price, condition badge, location, CTA; equal height via flex/grid | loading skeleton, available, reserved/sold badge |
| Category card | Image/icon `aspect-[4/3]`, name, count optional; equal height | loading, default |
| Badge | Status badges use text+color+icon (not color only); the condition badge has one accent tint per condition (Q-122) | status variants map to UI labels |
| Table | Sortable header visuals only when API supports; sticky header optional; mobile card fallback | loading, empty, error |
| Dialog/AlertDialog | Confirm destructive actions (delete listing, cancel order, ban, refund decisions) | open/close |
| Toast | Success, error, warning and info/default, each with its own icon, color, left border, tint and a bar for the time left (Q-125); auto-dismiss after 5 s | show/hide, paused on hover |
| Skeleton | Matches card/table shapes | loading |
| Pagination | Prev/next + page numbers | disabled/loading |
| Navbar | Contents per FR-PAGE-01 plus notification bell; logo left; mobile hamburger | guest/auth/banned; an admin's My Orders opens `/dashboard/admin/orders` (Q-77) |
| Footer | Contents per FR-PAGE-02; new X mark, not the Twitter bird | default |
| Notification bell | Unread count badge | zero/unread/loading |

## Equal-height / equal-image rules
- Listing grid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`; cards `h-full flex flex-col`; image wrapper fixed aspect ratio; content `flex-1`.
- Category grid: same grid; fixed aspect ratio image/icon container.
- Use `object-cover` for listing images; never stretch.

## Related docs

- [design-tokens.md](design-tokens.md)
- [page-layouts.md](page-layouts.md)
- [ux-states.md](ux-states.md)
