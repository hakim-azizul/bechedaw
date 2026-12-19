import { cache } from "react";
import type { Listing } from "@/lib/listings";
import { getToken } from "@/lib/server-api";
import { getSession } from "@/lib/session";

export type ListingDetails = Listing & {
  seller: Listing["seller"] & { trustScore: { averageRating: number | null; reviewCount: number } };
  isWishlisted?: boolean; // only for a logged-in visitor
  blockedUntil?: string; // this buyer cannot order it before then (Q-107)
  preview?: true; // not public: only its seller or an admin gets to see it
};

// Server only. Returns null when the listing does not exist or this visitor may not see it.
// cache() keeps it at one request per page, because every request counts as a view.
export const getListing = cache(async (id: string): Promise<ListingDetails | null> => {
  const headers = (await getSession()) ? { Authorization: `Bearer ${await getToken()}` } : undefined;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/listings/${encodeURIComponent(id)}`,
    { headers, cache: "no-store" },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The listing could not be loaded (${res.status}).`);
  return (await res.json()).data;
});
