import type { Listing } from "../listings/listings.model.js";

// What each condition means. Sent with the categories and used by the assistant.
export const conditionGuide: Record<Listing["condition"], string> = {
  new: "Never used.",
  "like-new": "Used very little, with no or almost no signs of use.",
  used: "Used before and working. Expect normal signs of use and read the description.",
  refurbished: "Repaired or restored to working order before the sale.",
};

// The only platform facts the assistant may use. Keep them in step with docs/domain/business-rules.md
// and the Terms page.
export const faq = `
Buying: Browse or search the listings, open one and choose Buy Now. You need an account. The product is reserved for up to 10 minutes while you pay. You cannot buy your own listing.
Payments: Only by card, online, through Stripe, in BDT. We never see or store card details. There is no cash on delivery. This is a demo project: payments run in test mode and no real money is charged.
After paying: The seller ships the order, and you follow its status in your dashboard. You can open a receipt there.
Cancellations and refunds: You can cancel an order as long as it is not paid. You can ask for a refund of a paid order until it is delivered, or within 3 days after the seller marks it as delivered. You can ask once per order, and our team decides.
Selling: Apply with "Become a Seller" and upload an identity document (JPG, PNG or PDF). After our team approves you, create a listing with 1 to 5 photos, a price, a category, a condition and a location. Our team reviews every listing before buyers can see it, and again when its details change.
Pricing: Sellers set their own prices, at least BDT 100. To choose a price, compare similar listings and consider age, condition and what is included. The price cannot change while a buyer is paying.
Reviews: Only the buyer can review, once per order, after it is delivered, with 1 to 5 stars. A seller's trust score is the average of their reviews. Our team can remove impolite or dishonest reviews.
Safety: Our team checks sellers and listings. An account that breaks the rules can be banned.`;
