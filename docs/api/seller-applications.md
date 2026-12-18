Purpose: Define seller application submission, document attachment, status, and admin review endpoints.

# Seller application endpoints

> Conventions: [conventions.md](conventions.md). Uploads: [uploads.md](uploads.md).
> In requests, the document is the `public_id` that Cloudinary returned for a `nid-document` upload. In answers, `nidOrDocument` is the stored file name or `null`. The name alone opens nothing: only admins get a link (API-UPLOAD-02).

## API-SELLERAPP-01 — `POST /api/seller-applications`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user (User or Seller) |
| Request | `{ "businessName", "businessDescription?", "nidOrDocument?" }`; shared form from `/become-seller` and dashboard route (Q-31) |
| Validation | No existing `pending` application for `userId` (`409`); document optional at submit (Q-44) but validated type/size if present (BR-SELLER-04) |
| Success | `201 { "id", "status": "pending", "nidOrDocument" }` |
| Errors | `409 ERR_APPLICATION_PENDING`, `422 ERR_UPLOAD_TYPE`, `422 ERR_UPLOAD_SIZE`, `403` for a banned user, an admin or an approved seller (Q-103) |
| FR · BR | FR-SELLER-01 · BR-SELLER-01, BR-SELLER-04, BR-SELLER-07 |

## API-SELLERAPP-02 — `GET /api/seller-applications/me`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user |
| Request | none |
| Success | `200 { "_id", "status", "businessName", "businessDescription", "nidOrDocument", "rejectionReason", "reviewedAt", "createdAt" }` of the newest application; `(user, none)` UI derives "rejected" from newest record (BR-SELLER-05) |
| Errors | `404` if none |
| FR · BR | FR-SELLER-02, FR-SELLER-04 · BR-SELLER-05 |

## API-SELLERAPP-03 — `POST /api/seller-applications/:id/document`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user, owner of application |
| Request | `{ "publicId": string }` from `API-UPLOAD-01` with `kind=nid-document` |
| Validation | Application `status=pending`, `nidOrDocument == null`; type/size validated; private storage only |
| Success | `200 { "nidOrDocument": "<private ref>" }` — `(seller,pending)` stays `(seller,pending)` (Q-54) |
| Errors | `409 ERR_DOCUMENT_ALREADY_SET`, `409 ERR_STALE_APPLICATION` (already decided), `422 ERR_UPLOAD_TYPE`, `422 ERR_UPLOAD_SIZE`, `404 ERR_NOT_FOUND` (non-owner, BR-SEC-04) |
| FR · BR | FR-SELLER-02, FR-SELLER-10 · BR-SELLER-08, BR-SELLER-04 |

## API-SELLERAPP-04 — `GET /api/seller-applications`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `?status=pending\|approved\|rejected&page&limit` |
| Success | `200` paginated list with `"Incomplete"` badge when `nidOrDocument=null` (Q-44) |
| Errors | `403` |
| FR · BR | FR-ADMIN-03, FR-SELLER-08 · BR-SELLER-01 |

## API-SELLERAPP-05 — `POST /api/seller-applications/:id/approve`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | none |
| Validation | Target `status=pending` AND `nidOrDocument != null` (Q-44/Q-49); transaction: application `approved`, user `(user,none)→(seller,approved)` or `(seller,pending)→(seller,approved)`, notification; `reviewedBy`, `reviewedAt` set |
| Success | `200 { "status": "approved", "role": "seller" }` |
| Errors | `409 ERR_APPLICATION_INCOMPLETE`, `409 ERR_STALE_APPLICATION`, `403` |
| FR · BR | FR-SELLER-03, FR-SELLER-08, FR-SELLER-09 · BR-SELLER-01, BR-SELLER-02, BR-SELLER-06 |

## API-SELLERAPP-06 — `POST /api/seller-applications/:id/reject`

| Item | Detail |
|---|---|
| Auth | Admin |
| Request | `{ "reason": string }` |
| Success | `200 { "status": "rejected" }`; `rejectionReason` set; notification `application_rejected`; rejection is final for this record |
| Errors | `409 ERR_STALE_APPLICATION`, `403` |
| FR · BR | FR-SELLER-03 · BR-SELLER-02, BR-NOTIF-01 |

## API-SELLERAPP-07 — `POST /api/seller-applications/:id/reapply`

| Item | Detail |
|---|---|
| Auth | Bearer + DB user (owner) |
| Request | Same as API-SELLERAPP-01 |
| Validation | No existing `pending` application (partial unique index); new record created |
| Success | `201 { "id", "status": "pending", "nidOrDocument" }` |
| Errors | `409 ERR_APPLICATION_PENDING`, `403`, `404 ERR_NOT_FOUND` (not the owner) |
| FR · BR | FR-SELLER-04 · BR-SELLER-05, BR-SELLER-07 |

## Related docs

- [endpoints-index.md](endpoints-index.md)
- [uploads.md](uploads.md)
- [../domain/state-machines.md](../domain/state-machines.md)
