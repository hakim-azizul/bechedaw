import { headers as nextHeaders } from "next/headers";
import { cache } from "react";
import type { Listing } from "@/lib/listings";
import { getToken } from "@/lib/server-api";
import { getSession } from "@/lib/session";

export type ListingDetails = Listing & {
  seller: Listing["seller"] & { trustScore: { averageRating: number | null; reviewCount: number } };
  isWishlisted?: boolean; // only for a logged-in visitor
  blockedUntil?: string; // this buyer cannot order it before then
  preview?: true; // not public: only its seller or an admin gets to see it
};

// Server only. Returns null when the listing does not exist or this visitor may not see it.
// cache() keeps it at one request per page, because every request counts as a view. The visitor's
// User-Agent goes along, so the API does not count search engine bots.
export const getListing = cache(async (id: string): Promise<ListingDetails | null> => {
  const headers: Record<string, string> = { "User-Agent": (await nextHeaders()).get("user-agent") ?? "" };
  if (await getSession()) headers.Authorization = `Bearer ${await getToken()}`;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/listings/${encodeURIComponent(id)}`,
    { headers, cache: "no-store" },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The listing could not be loaded (${res.status}).`);
  return (await res.json()).data;
});
