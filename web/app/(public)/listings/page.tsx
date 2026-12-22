import type { Metadata } from "next";
import { PageHeader } from "@/components/section-header";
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
    <>
      <PageHeader
        eyebrow="Marketplace"
        title="Browse Listings"
        text="Every listing is checked by our team before it appears here."
      />
      <div className="page-container pt-10 pb-14 lg:pt-12 lg:pb-24">
        <ListingBrowser path="/listings" filters={readFilters(await searchParams)} categories={categories} />
      </div>
    </>
  );
}
