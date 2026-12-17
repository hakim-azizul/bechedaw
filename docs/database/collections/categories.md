Purpose: Define the `categories` collection fields, types, constraints, and an example document.

# Collection: `categories`

> Enums: none. All ids are `ObjectId` ([../overview.md](../overview.md)).

| Field | Type | Required | Default | Unique | Notes |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | server-generated | Yes | ID type decision. |
| `name` | string | Yes | — | No | e.g. Electronics, Furniture, Vehicles, Books, Fashion, Home Appliances. |
| `description` | string \| null | No | `null` | No | Category blurb. |
| `image` | string (URL) \| null | No | `null` | No | Public Cloudinary URL. |
| `isActive` | boolean | Yes | `true` | No | Drives popular-category cards. |
| `createdAt` | Date | Yes | `now` | No | Server-set. |

> A category with attached listings cannot be deleted (BR-LIST-06); deletion is blocked at the service layer and returned as `409`.

## Example document

```json
{
  "_id": "507f191e810c19729de860ea",
  "name": "Electronics",
  "description": "Phones, laptops, cameras and accessories",
  "image": "https://res.cloudinary.com/demo/image/upload/categories/electronics.png",
  "isActive": true,
  "createdAt": "2026-01-10T09:05:00.000Z"
}
```

## Related docs

- [../overview.md](../overview.md)
- [listings.md](listings.md)
- [../../domain/business-rules.md](../../domain/business-rules.md)
