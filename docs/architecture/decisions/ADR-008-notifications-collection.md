Purpose: Record that notifications are a persisted business collection (#7) with a bell UI.

# ADR-008: Notifications collection

- **Context:** The brief claims eight collections but enumerates seven; the Notifications section requires persistence (Q-01, Q-34).
- **Decision:** `notifications` is collection #7 with type/title/message/isRead/relatedId. A bell icon with unread count appears in navbar and dashboard header. Wishlist remains embedded in `users.wishlist`.
- **Consequences:** One more collection to index (`userId`, `isRead`, `createdAt`); notification type enum lives in `state-machines.md`.
- **Alternatives:** Toast-only notifications (rejected: no history or unread count).

## Related docs

- [../../database/collections/notifications.md](../../database/collections/notifications.md)
- [../../product/notifications.md](../../product/notifications.md)
