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
| Request | `{ "kind", "contentType": string, "size": number }`; `kind` is one of the table above |
| Validation | `kind` required; file type allowed for that kind; `size <= 5 * 1024 * 1024`. Cloudinary checks the real file type (signed `allowed_formats`); the API checks the real size when the URL is saved (see below) |
| Success | `201 { "uploadUrl", "fields": { "allowed_formats", "overwrite", "public_id", "timestamp", "type", "signature", "api_key" } }` (Q-100). The browser posts every field plus `file` to `uploadUrl`, unchanged. The API key is public by design; the API secret is never returned |
| Errors | `403 ERR_ROLE_FORBIDDEN` (`category-image` by a non-admin), `422 ERR_UPLOAD_TYPE`, `422 ERR_UPLOAD_SIZE`, `422 ERR_VALIDATION`, `429 ERR_RATE_LIMIT` |
| FR · BR | FR-AUTH-01, FR-AUTH-11, FR-LIST-02, FR-LIST-07, FR-SELLER-02, FR-SELLER-10 · BR-SELLER-04, NFR-SEC-08 |

Signed params are valid for one hour and for one file name; `overwrite=false` means a saved file cannot be replaced. The browser uploads directly to Cloudinary, then sends the result to the endpoint that owns it: listing, seller application, profile (API-USER-02) or category (API-CATEGORY-03/04). `nid-document` files use Cloudinary's `authenticated` type, so their URL does not open without a signature, and they are never exposed in public DTOs.

When an endpoint saves an image URL, `verifyImage` accepts only a URL from our own Cloudinary account and the folder of that kind, and asks Cloudinary for the real size. A signature cannot limit size, so the browser's `size` value alone proves nothing. Wrong URL: `422 ERR_VALIDATION`; too large: `422 ERR_UPLOAD_SIZE`. `verifyDocument` does the same for a NID document, by its `public_id`.

## API-UPLOAD-02 — `GET /api/uploads/document/:id`

| Item | Detail |
|---|---|
| Auth | `Bearer` + DB user, `requireRole(admin)` |
| Request | `:id` = `sellerApplications._id` |
| Validation | Application exists and has `nidOrDocument` |
| Success | `200 { "url": "<short-lived signed URL>", "expiresAt": "..." }` |
| Errors | `401`, `403 ERR_ROLE_FORBIDDEN`, `404 ERR_NOT_FOUND` |
| FR · BR | FR-SELLER-03, FR-ADMIN-03 · BR-SELLER-04, NFR-SEC-08 |

The link uses Cloudinary's expiring download address and works for 5 minutes. Document URLs are never placed in listing, user, or notification responses.

## Related docs

- [auth.md](auth.md)
- [seller-applications.md](seller-applications.md)
- [listings.md](listings.md)
- [../architecture/security.md](../architecture/security.md)
