Purpose: Show the entity-relationship model for all eight business collections and the grouped internal auth collections.

# Entity-relationship diagram

> Field names and types: [`collections/`](collections/). Enums: [`../domain/state-machines.md`](../domain/state-machines.md). All IDs and references are `ObjectId` ([overview.md](overview.md)).

```mermaid
erDiagram
    USERS ||--o{ SELLER_APPLICATIONS : "userId"
    USERS ||--o{ LISTINGS : "sellerId"
    USERS ||--o{ ORDERS : "buyerId"
    USERS ||--o{ ORDERS : "sellerId"
    USERS ||--o{ NOTIFICATIONS : "userId"
    USERS }o--o{ LISTINGS : "wishlist[]"
    CATEGORIES ||--o{ LISTINGS : "categoryId"
    LISTINGS ||--o{ ORDERS : "listingId"
    LISTINGS ||--o{ REVIEWS : "listingId"
    ORDERS ||--o{ PAYMENTS : "orderId"
    ORDERS ||--o| REVIEWS : "orderId (unique)"
    SELLER_APPLICATIONS }o--o| USERS : "reviewedBy"
    BETTERAUTH_INTERNAL ||--|| USERS : "account/session userId"

    USERS {
        ObjectId _id PK
        string email UK
        string role
        string sellerStatus
        boolean isBanned
        ObjectId wishlist "array"
    }
    CATEGORIES {
        ObjectId _id PK
        string name
        boolean isActive
    }
    LISTINGS {
        ObjectId _id PK
        ObjectId sellerId FK
        ObjectId categoryId FK
        string status
        ObjectId reservedBy "extension"
        Date deletedAt "extension"
        boolean sellerIsBanned "extension"
    }
    ORDERS {
        ObjectId _id PK
        ObjectId buyerId FK
        ObjectId sellerId FK
        ObjectId listingId FK
        number amount
        number snapshot_price "extension, equals amount"
        string status
        string paymentStatus
        Date expiresAt "extension, lazy stale sweep"
        string currency "extension, single config"
        string sessionId "extension, Stripe session lookup"
    }
    PAYMENTS {
        ObjectId _id PK
        ObjectId orderId FK
        string transactionId UK "Stripe session id"
        string status
        string refundReason "extension"
        string refundError "extension"
        string stripeRefundId "extension"
    }
    REVIEWS {
        ObjectId _id PK
        ObjectId orderId FK_UK
        ObjectId reviewerId FK
        ObjectId sellerId FK
    }
    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId userId FK
        string type
        boolean isRead
    }
    SELLER_APPLICATIONS {
        ObjectId _id PK
        ObjectId userId FK
        string status
        ObjectId nidOrDocument "nullable"
    }
    BETTERAUTH_INTERNAL {
        ObjectId _id PK
        ObjectId userId FK
        string collection "session|account|verification|jwks"
    }
```

`BETTERAUTH_INTERNAL` is one grouped box representing four internal collections (`session`, `account`, `verification`, `jwks`) documented together in [`collections/betterauth-internal.md`](collections/betterauth-internal.md) (Q-29).

## Relationship notes

| Relationship | Cardinality | Rule |
|---|---|---|
| `users → listings` | 1:N | Seller owns listings; `sellerId` is ObjectId. |
| `users → orders` | 1:N twice | `buyerId` and `sellerId` both reference users; seller may also be buyer. |
| `listings → orders` | 1:N | Snapshots keep order history after soft delete (Q-10, Q-46). |
| `orders → payments` | 1:N | One record per attempt; at most one `status=paid` (Q-43). |
| `orders → reviews` | 1:1 | Unique `orderId`; only delivered orders (BR-REVIEW-01). |
| `users ↔ listings` via `wishlist` | N:M embedded | Array of listing ObjectIds on the user document. |
| `users → sellerApplications` | 1:N over time | At most one `status=pending` at a time (Q-49). |
| `orders → buyerContact` | embedded | `name`/`phone` visible only to order seller and admin (B). |
| `orders → timeline[]` | embedded | `{ status, at, byRole, byUserId, note }` per status change (Q-16/B). |

## Related docs

- [overview.md](overview.md)
- [collections/users.md](collections/users.md)
- [indexes.md](indexes.md)
