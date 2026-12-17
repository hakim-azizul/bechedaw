Purpose: Record the storage split between public listing images and private identity documents.

# ADR-010: Cloudinary public/private split

- **Context:** NID documents are sensitive; listing images must be publicly deliverable (Q-11).
- **Decision:** Cloudinary for both. Listing images are public URLs; NID documents go to a private/restricted folder. Allowed `jpg/png/pdf`, max 5 MB, validated on the server.
- **Consequences:** Document URLs require authorized delivery/signed access; validation is duplicated client and server.
- **Alternatives:** Local disk (rejected: not production-safe), public storage for documents (rejected: privacy).

## Related docs

- [../security.md](../security.md)
- [../../database/collections/seller-applications.md](../../database/collections/seller-applications.md)
