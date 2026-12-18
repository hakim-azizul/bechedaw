import type { Metadata } from "next";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { getCategories } from "@/lib/categories";
import { readFilters } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Browse Listings",
  description: "Search pre-owned phones, furniture, vehicles, books and more on Bechedaw.com.",
};

export default async function ListingsPage({ searchParams }: PageProps<"/listings">) {
  const categories = await getCategories({ activeOnly: true });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl">Browse Listings</h1>
      <p className="mt-2 mb-8 text-muted-foreground">Every listing is checked by our team before it appears here.</p>
      <ListingBrowser path="/listings" filters={readFilters(await searchParams)} categories={categories} />
    </div>
  );
}
