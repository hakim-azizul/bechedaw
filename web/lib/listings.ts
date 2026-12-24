import type { PageMeta } from "@/lib/server-api";

export type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: keyof typeof CONDITIONS;
  location: string;
  status: "pending" | "approved" | "rejected" | "sold";
  rejectionReason: string | null;
  views: number;
  isFeatured: boolean;
  createdAt: string;
  category: { _id: string; name: string; slug: string };
  seller: { _id: string; name: string };
  isReserved: boolean;
};

export const CONDITIONS = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

export const SORTS = {
  newest: "Newest first",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  popular: "Most popular",
};

// The search parameters that a visitor can set. They are kept in the page URL, so a
// refresh, the back button and a shared link all show the same results.
const FILTERS = ["q", "categoryId", "minPrice", "maxPrice", "condition", "location", "sort", "page"] as const;
// Admins have three more.
const ADMIN_FILTERS = [...FILTERS, "status", "sellerId", "isFeatured"] as const;
export type Filters = Partial<Record<(typeof ADMIN_FILTERS)[number], string>>;

// Reads the filters from the URL. Empty and unknown parameters are left out, because the API refuses them.
export function readFilters(params: Record<string, string | string[] | undefined>, isAdmin = false): Filters {
  return Object.fromEntries(
    (isAdmin ? ADMIN_FILTERS : FILTERS).map((name) => [name, [params[name]].flat()[0]?.trim()]).filter(([, value]) => value),
  );
}

export function filtersUrl(path: string, filters: Record<string, string | undefined>) {
  const filled = Object.entries(filters).filter((entry): entry is [string, string] => !!entry[1]);
  const query = new URLSearchParams(filled).toString();
  return query ? `${path}?${query}` : path;
}

// Server only. An invalid value in the URL, such as maxPrice=abc, finds nothing.
// With the token of an admin it searches listings in every status. `limit` is for the sitemap only.
export async function searchListings(
  filters: Filters & { limit?: string },
  adminToken?: string,
): Promise<{ data: Listing[]; meta: PageMeta }> {
  const path = adminToken ? "/api/admin/listings" : "/api/listings";
  const res = await fetch(filtersUrl(process.env.NEXT_PUBLIC_API_URL + path, filters), {
    headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : undefined,
    cache: "no-store",
  });
  if (res.status === 422) {
    return { data: [], meta: { page: 1, limit: 12, total: 0, totalPages: 0, hasNext: false } };
  }
  if (!res.ok) throw new Error(`The listings could not be loaded (${res.status}).`);
  return res.json();
}

// Server only. At most 8, newest first.
export async function getFeaturedListings(): Promise<Listing[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/listings/featured`, { cache: "no-store" });
  if (!res.ok) throw new Error(`The featured listings could not be loaded (${res.status}).`);
  return (await res.json()).data;
}
