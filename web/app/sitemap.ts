import type { MetadataRoute } from "next";
import { getCategories } from "@/lib/categories";
import { searchListings, type Listing } from "@/lib/listings";
import { SITE_URL } from "@/lib/seo";

const pages = ["/", "/listings", "/categories", "/about", "/contact", "/become-seller", "/terms", "/login", "/register"];

// Every public page, active category and approved listing, from the public API. Made fresh on each
// request, because the API is read without a cache. If the API fails, the request fails, so search
// engines try again later instead of reading a short list.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, listings] = await Promise.all([getCategories({ activeOnly: true }), allListings()]);
  return [
    ...pages.map((path) => ({ url: SITE_URL + path })),
    ...categories.map(({ slug }) => ({ url: `${SITE_URL}/categories/${slug}` })),
    ...listings.map(({ _id, createdAt }) => ({ url: `${SITE_URL}/listings/${_id}`, lastModified: createdAt })),
  ];
}

// The API gives at most 50 listings a page, so this reads page after page.
async function allListings() {
  const listings: Listing[] = [];
  for (let page = 1; ; page++) {
    const { data, meta } = await searchListings({ page: String(page), limit: "50" });
    listings.push(...data);
    if (!meta.hasNext) return listings;
  }
}
