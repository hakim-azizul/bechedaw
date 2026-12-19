Purpose: List the brief's optional "for distinction" extras, explicitly unmarked, with effort and dependencies.

# Optional features (no marks)

> Source: [`original-brief.md`](original-brief.md) §Optional Requirements (For Distinction). The brief states these "will not carry any marks". Implement only after the grading checklist is complete.
> Related decisions: Q-24 (receipt button is required for paid orders, so the PDF variant is only an enhancement), Q-25 (`isFeatured` admin-only in v1).

| ID | Extra | Brief text | Effort | Dependencies | Unmarked? |
|---|---|---|---|---|---|
| OPT-01 | Real-time messaging | "Real-Time Messaging: In-app chat between buyer and seller on a listing." | L | Auth, listings, orders; WebSocket/SSE layer; new messages collection | Yes — no marks |
| OPT-02 | Wishlist price-drop notifications | "Wishlist / Save for Later: Save favorite listings to view and buy later (already included in the buyer dashboard; extend with notifications on price drops)." | M | FR-LIST-10, FR-NOTIF-*; fires when a seller lowers a price, so no scheduled job (Q-88) | Yes — no marks; base wishlist is already required |
| OPT-03 | PDF invoice / receipt | "PDF Invoice / Receipt Generation: Downloadable PDF receipts for successful orders." | M | FR-ORDER-09, payments, PDF library | Yes — no marks; the receipt button itself is required (Q-24) |
| OPT-04 | Seller-promoted listings | "Featured Listings: Sellers can promote a listing for higher visibility." | M | FR-LIST-06, `isFeatured`; admin approval flow; payment if paid promotion | Yes — no marks; v1 `isFeatured` is admin-only (Q-25) |
| OPT-05 | Email notifications | "Email Notifications: Automated email notifications for order confirmations, payment success, listing approvals, and seller application decisions." | M | FR-NOTIF-02–05, mail provider env vars | Yes — no marks |
| OPT-06 | Item quantity (candidate) | Not in the brief; suggested by the owner (Q-107) | L | Listing form, cards and details, checkout, reservation, refunds, analytics, seed | Yes — not in the brief |

## Selected extras (Q-88)

Built only if the work of 2026-12-22 finishes early. Dropped first if the schedule slips.

| Order | Extra | Behavior | Docs to update before coding |
|---|---|---|---|
| 1 | OPT-03 | The receipt button (FR-ORDER-09) downloads a PDF generated from the API-ORDER-09 payload. | API-ORDER-09 |
| 2 | OPT-02 | When API-LISTING-05 lowers the price of an `approved` listing, each user with it in `users.wishlist` gets one notification linking to the listing. Price increases send nothing. | Register the new notification type in [../domain/state-machines.md](../domain/state-machines.md), then [../product/notifications.md](../product/notifications.md) |

OPT-01, OPT-04 and OPT-05 are out of scope.

## Candidate: item quantity (OPT-06)

Not built. A seller could offer several identical items in one listing.

- **Effort: L**, about as much as checkout, payment confirmation and refunds together. A reservation is now one buyer on the listing (`reservedBy`); it would have to become one per order. The index that allows one pending order per listing, the step to `sold`, the return to sale after a refund, the price freeze and the revenue figures all rely on one item per listing.
- **Risk: high.** It changes the code that prevents selling an item twice, which is finished and tested, so every payment test must be repeated. A mistake there means overselling or wrong refunds.
- **Benefit: low.** Pre-owned goods are mostly single items, and a seller can create a second listing.
- **Recommendation:** not before the submission.

## Scope rules

- The brief asks for "a minimum of 2-5 optional requirements"; all five are documented here, plus one candidate of our own (OPT-06); none are in the 100% marks checklist.
- No extra may replace a mandatory FR/NFR requirement.
- `Google social login` is optional in the brief's Authentication section but is tracked as FR-AUTH-05, not as an unmarked extra.

## Related docs

- [original brief](original-brief.md)
- [grading checklist](grading-checklist.md)
- [functional requirements](functional-requirements.md)
