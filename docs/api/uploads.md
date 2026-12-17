Purpose: Define signed Cloudinary uploads for public listing images and private NID documents.

# Uploads

> Q-11: listing images public, NID documents private/restricted. Allowed `jpg/png/pdf`, max 5 MB, validated server-side (BR-SELLER-04).

## API-UPLOAD-01 — `POST /api/uploads/sign`

| Item | Detail |
|---|---|
| Auth | `Bearer` + DB user (`resolveUser`), rate limited |
| Request | `{ "kind": "listing-image" | "nid-document", "fileName": string, "contentType": string, "size": number }` |
| Validation | `kind` required; extension `jpg/png/pdf`; `size <= 5 * 1024 * 1024`; MIME sniffed after upload |
| Success | `201 { "signature": "...", "timestamp": number, "cloudName": "...", "folder": "...", "publicId": "...", "uploadUrl": "..." }` — no API secret returned |
| Errors | `422 ERR_UPLOAD_TYPE`, `422 ERR_UPLOAD_SIZE`, `429 ERR_RATE_LIMIT` |
| FR · BR | FR-LIST-02, FR-SELLER-02, FR-SELLER-10 · BR-SELLER-04, NFR-SEC-08 |

Signed params are short-lived; the browser uploads directly to Cloudinary, then sends the returned `publicId` to the listing or application endpoint. `listing-image` folders are public; `nid-document` folders are private and never exposed in public DTOs.

## API-UPLOAD-02 — `GET /api/uploads/document/:id`

| Item | Detail |
|---|---|
| Auth | `Bearer` + DB user, `requireRole(admin)` |
| Request | `:id` = `sellerApplications._id` |
| Validation | Application exists and has `nidOrDocument` |
| Success | `200 { "url": "<short-lived signed URL>", "expiresAt": "..." }` |
| Errors | `401`, `403 ERR_ROLE_ADMIN_ONLY`, `404 ERR_NOT_FOUND` |
| FR · BR | FR-SELLER-03, FR-ADMIN-03 · BR-SELLER-04, NFR-SEC-08 |

Document URLs are never placed in listing, user, or notification responses.

## Related docs

- [auth.md](auth.md)
- [seller-applications.md](seller-applications.md)
- [listings.md](listings.md)
- [../architecture/security.md](../architecture/security.md)
