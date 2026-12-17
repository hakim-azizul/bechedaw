Purpose: List the brief's optional "for distinction" extras, explicitly unmarked, with effort and dependencies.

# Optional features (no marks)

> Source: [`original-brief.md`](original-brief.md) §Optional Requirements (For Distinction). The brief states these "will not carry any marks". Implement only after the grading checklist is complete.
> Related decisions: Q-24 (receipt button is required for paid orders, so the PDF variant is only an enhancement), Q-25 (`isFeatured` admin-only in v1).

| ID | Extra | Brief text | Effort | Dependencies | Unmarked? |
|---|---|---|---|---|---|
| OPT-01 | Real-time messaging | "Real-Time Messaging: In-app chat between buyer and seller on a listing." | L | Auth, listings, orders; WebSocket/SSE layer; new messages collection | Yes — no marks |
| OPT-02 | Wishlist price-drop notifications | "Wishlist / Save for Later: Save favorite listings to view and buy later (already included in the buyer dashboard; extend with notifications on price drops)." | M | FR-LIST-10, FR-NOTIF-*, scheduled price check | Yes — no marks; base wishlist is already required |
| OPT-03 | PDF invoice / receipt | "PDF Invoice / Receipt Generation: Downloadable PDF receipts for successful orders." | M | FR-ORDER-09, payments, PDF library | Yes — no marks; the receipt button itself is required (Q-24) |
| OPT-04 | Seller-promoted listings | "Featured Listings: Sellers can promote a listing for higher visibility." | M | FR-LIST-06, `isFeatured`; admin approval flow; payment if paid promotion | Yes — no marks; v1 `isFeatured` is admin-only (Q-25) |
| OPT-05 | Email notifications | "Email Notifications: Automated email notifications for order confirmations, payment success, listing approvals, and seller application decisions." | M | FR-NOTIF-02–05, mail provider env vars | Yes — no marks |

## Scope rules

- The brief asks for "a minimum of 2-5 optional requirements"; all five are documented here, none are in the 100% marks checklist.
- No extra may replace a mandatory FR/NFR requirement.
- `Google social login` is optional in the brief's Authentication section but is tracked as FR-AUTH-05, not as an unmarked extra.

## Related docs

- [original brief](original-brief.md)
- [grading checklist](grading-checklist.md)
- [functional requirements](functional-requirements.md)
