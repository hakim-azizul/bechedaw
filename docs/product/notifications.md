Purpose: Specify in-app notification behavior and UI surfaces.

# Notifications

## Triggers and recipients
Source of truth for notification type enum: [../domain/state-machines.md](../domain/state-machines.md).

| Type | Recipient | Trigger |
|---|---|---|
| `listing_approved` | Seller | Admin approves listing |
| `listing_rejected` | Seller | Admin rejects listing |
| `application_approved` | Applicant | Seller application approved/promoted |
| `application_rejected` | Applicant | Seller application rejected |
| `order_placed` | Seller | Order confirmed after payment verified (Q-58) |
| `payment_success` | Buyer | Payment verified/confirmed |
| `order_status` | Buyer/Seller as relevant | Order status change incl. refund decision (Q-58) |

## UI
- Bell icon in navbar and dashboard header with unread count (`API-NOTIF-02`).
- Dropdown/panel lists notifications (`API-NOTIF-01`) with title, message, time, read state.
- Actions: mark one read (`API-NOTIF-03`), mark all read (`API-NOTIF-04`).
- Clicking a notification navigates to the relevant page (order/listing/application) when link data exists.

## States
- Loading skeleton rows.
- Empty: "No notifications yet".
- Error: retry inline.

## Related docs

- [../api/notifications.md](../api/notifications.md)
- [../database/collections/notifications.md](../database/collections/notifications.md)
- [dashboards-spec.md](dashboards-spec.md)
