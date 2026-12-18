Purpose: Define signed Cloudinary uploads for public listing images and private NID documents.

# Uploads

> Q-11: listing, profile and category images are public; NID documents are private/restricted. Max 5 MB for every kind, validated server-side (BR-SELLER-04, Q-91).

| Kind | Allowed types | Who | Folder |
|---|---|---|---|
| `listing-image` | `jpg/png` | Any logged-in user | Public |
| `profile-image` | `jpg/png` | Any logged-in user | Public |
| `category-image` | `jpg/png` | Admin | Public |
| `nid-document` | `jpg/png/pdf` | Any logged-in user | Private |

## API-UPLOAD-01 — `POST /api/uploads/sign`

| Item | Detail |
|---|---|
| Auth | `Bearer` + DB user (`resolveUser`), rate limited |
| Request | `{ "kind", "fileName": string, "contentType": string, "size": number }`; `kind` is one of the table above |
| Validation | `kind` required; file type allowed for that kind; `size <= 5 * 1024 * 1024`; MIME sniffed after upload |
| Success | `201 { "signature": "...", "timestamp": number, "cloudName": "...", "folder": "...", "publicId": "...", "uploadUrl": "..." }` — no API secret returned |
| Errors | `403 ERR_ROLE_FORBIDDEN` (`category-image` by a non-admin), `422 ERR_UPLOAD_TYPE`, `422 ERR_UPLOAD_SIZE`, `429 ERR_RATE_LIMIT` |
| FR · BR | FR-AUTH-01, FR-AUTH-11, FR-LIST-02, FR-LIST-07, FR-SELLER-02, FR-SELLER-10 · BR-SELLER-04, NFR-SEC-08 |

Signed params are short-lived. The browser uploads directly to Cloudinary, then sends the result to the endpoint that owns it: listing, seller application, profile (API-USER-02) or category (API-CATEGORY-03/04). `nid-document` files are never exposed in public DTOs.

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
