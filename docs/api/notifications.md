Purpose: Define notification inbox and unread-count endpoints.

# Notification endpoints

> Triggers and timing: [`../product/notifications.md`](../product/notifications.md). Q-58: `order_placed` at payment verification, refund decisions use `order_status`.

## API-NOTIF-01 — `GET /api/notifications`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | `?isRead=true\|false&page&limit`; without `isRead` all notifications |
| Success | `200 { "data": [{ "_id", "type", "title", "message", "isRead", "relatedId", "createdAt" }], "meta": {...} }`, newest first |
| Errors | `401` |
| FR · BR | FR-NOTIF-02, FR-NOTIF-03, FR-NOTIF-04, FR-NOTIF-05, FR-NOTIF-06, FR-NOTIF-07, FR-NOTIF-08 · BR-NOTIF-01, BR-NOTIF-02, BR-NOTIF-03 |

## API-NOTIF-02 — `GET /api/notifications/unread-count`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | none |
| Success | `200 { "unread": number }` — bell dropdown badge |
| Errors | `401` |
| FR · BR | FR-NOTIF-07 · BR-NOTIF-02 |

## API-NOTIF-03 — `POST /api/notifications/:id/read`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, owner of notification |
| Request | `:id` |
| Success | `200 { "isRead": true }` |
| Errors | `404 ERR_NOT_FOUND` (unknown, or of another user, also for an admin, BR-SEC-04), `401` |
| FR · BR | FR-NOTIF-07 |

## API-NOTIF-04 — `POST /api/notifications/read-all`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | none |
| Success | `200 { "updated": number }` |
| Errors | `401` |
| FR · BR | FR-NOTIF-07 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [../database/collections/notifications.md](../database/collections/notifications.md)
