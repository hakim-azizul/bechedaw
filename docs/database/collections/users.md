Purpose: Define the `users` collection fields, types, constraints, and an example document.

# Collection: `users`

> Enums: [`../../domain/state-machines.md`](../../domain/state-machines.md). All ids are `ObjectId` ([../overview.md](../overview.md)). Brief fields are kept verbatim; extensions are marked.

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision; JWT `sub` is its string form. |
| `name` | string | Yes | — | No | Registration field. |
| `email` | string | Yes | — | Yes | Lowercased; unique index. |
| `password` | — | No | — | — | Brief field name retained for traceability; **not stored** — hash lives in BetterAuth `account` (Q-29). |
| `profileImage` | string (URL) | No | `null` | No | Public Cloudinary URL. Required by the register form; `null` only until the upload after registration succeeds (Q-91). |
| `phone` | string | No | `null` | No | Editable in profile settings. |
| `address` | string | No | `null` | No | Editable in profile settings. |
| `role` | enum | Yes | `user` | No | Values: [`../../domain/state-machines.md#enum-registry`](../../domain/state-machines.md#enum-registry); server-derived (Q-30). |
| `sellerStatus` | enum \| null | No | `null` | No | Only when `role=seller`; values in state-machines.md; `(user, none)` derives "rejected" from newest application (Q-49). |
| `businessName` | string \| null | No | `null` | No | Collected at signup for Sell intent (Q-05). |
| `businessDescription` | string \| null | No | `null` | No | Seller profile. |
| `isBanned` | boolean | Yes | `false` | No | One flag for ban/suspension (Q-18). |
| `wishlist` | ObjectId[] | Yes | `[]` | No | Listing ids embedded; no separate wishlist collection. |
| `createdAt` | Date | Yes | `now` | No | Server-set. |
| `updatedAt` | Date | Yes | `now` | No | Server-set. |
| `emailVerified` | boolean | Yes | `false` | No | Written by BetterAuth; not used by the app. |
| `banReason` | string \| null | No | `null` | No | **Extension (Q-18).** |
| `bannedAt` | Date \| null | No | `null` | No | **Extension (Q-18).** |

> ASSUMPTION: `banReason`/`bannedAt` extend the brief so an admin can see why and when a ban occurred; Q-18 accepts them as optional.

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Amina Rahman",
  "email": "amina@example.com",
  "profileImage": "https://res.cloudinary.com/demo/image/upload/avatars/amina.png",
  "phone": "+8801711000000",
  "address": "Dhanmondi, Dhaka",
  "role": "seller",
  "sellerStatus": "approved",
  "businessName": "Amina Pre-Loved",
  "businessDescription": "Home appliances and furniture",
  "isBanned": false,
  "wishlist": ["507f191e810c19729de860ea"],
  "createdAt": "2026-01-10T09:00:00.000Z",
  "updatedAt": "2026-02-01T12:30:00.000Z"
}
```

Hex strings above represent `ObjectId` values in JSON rendering.

## Related docs

- [../overview.md](../overview.md)
- [../indexes.md](../indexes.md)
- [seller-applications.md](seller-applications.md)
- [../../domain/roles-and-permissions.md](../../domain/roles-and-permissions.md)
