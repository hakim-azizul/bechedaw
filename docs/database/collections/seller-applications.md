Purpose: Define the `sellerApplications` collection fields, types, constraints, and an example document.

# Collection: `sellerApplications`

> Enums (`status`) are defined in [`../../domain/state-machines.md`](../../domain/state-machines.md). All ids are `ObjectId` ([../overview.md](../overview.md)). Extension fields are marked.

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `userId` | ObjectId | Yes | — | No | Applicant; partial unique index where `status=pending` (Q-49). |
| `businessName` | string | Yes | — | No | From signup (Sell intent) or Become a Seller form. |
| `businessDescription` | string \| null | No | `null` | No | Become a Seller form. |
| `nidOrDocument` | string \| null | No | `null` | No | Name of the private Cloudinary file (`<public_id>.<format>`), not a URL; **nullable at signup by Q-44**; approval guard requires non-null. |
| `status` | enum | Yes | `pending` | No | Values in state-machines.md. |
| `reviewedBy` | ObjectId \| null | No | `null` | No | Admin `_id` on decision/promotion. |
| `reviewedAt` | Date \| null | No | `null` | No | Decision timestamp. |
| `createdAt` | Date | Yes | `now` | No | Server-set. |
| `rejectionReason` | string \| null | No | `null` | No | **Extension (Q-47):** shown in pending/rejected status page. |

> ASSUMPTION: `rejectionReason` extends the brief; nullable `nidOrDocument` implements Q-44 so one queue can hold signup-created applications until the document is uploaded.

## Example document

```json
{
  "_id": "507f1f77bcf86cd799439017",
  "userId": "507f1f77bcf86cd799439020",
  "businessName": "Rahim Second-hand",
  "businessDescription": "Books and furniture",
  "nidOrDocument": "bechedaw/documents/0b9f6c1e-5d1a-4a53-9a3e-2f1f5c0f7b11.pdf",
  "status": "approved",
  "reviewedBy": "507f1f77bcf86cd799439001",
  "reviewedAt": "2026-02-02T10:30:00.000Z",
  "createdAt": "2026-02-01T08:00:00.000Z",
  "rejectionReason": null
}
```

## Related docs

- [../overview.md](../overview.md)
- [../indexes.md](../indexes.md)
- [../data-integrity.md](../data-integrity.md)
- [users.md](users.md)
