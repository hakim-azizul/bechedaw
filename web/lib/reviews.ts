type Review = { rating: number; comment: string; createdAt: string };
export type MyReview = Review & { _id: string; orderId: string; title: string; seller: { _id: string; name: string } };
export type AdminReview = MyReview & { reviewer: { _id: string; name: string } };
export type SellerReview = Review & { name: string };
export type Testimonial = { rating: number; comment: string; name: string };

// Server only. Public data, so no login is needed.
async function load(path: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews/${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`The reviews could not be loaded (${res.status}).`);
  return (await res.json()).data;
}

// The newest reviews of a seller.
export async function getSellerReviews(sellerId: string, limit: number): Promise<SellerReview[]> {
  return (await load(`seller/${sellerId}?limit=${limit}`)).reviews;
}

// At most 6 good reviews for the home page, newest first.
export function getTestimonials(): Promise<Testimonial[]> {
  return load("testimonials");
}
