import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/section-header";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { getCategory } from "@/lib/categories";
import { readFilters } from "@/lib/listings";

type Props = PageProps<"/categories/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  return { title: category?.name, description: category?.description };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();

  // The page itself decides the category, so one in the URL is ignored.
  const filters = readFilters({ ...(await searchParams), categoryId: "" });

  return (
    <>
      <PageHeader eyebrow="Category" title={category.name} text={category.description} />
      <div className="page-container pt-10 pb-14 lg:pt-12 lg:pb-24">
        <ListingBrowser path={`/categories/${category.slug}`} filters={filters} categoryId={category._id} />
      </div>
    </>
  );
}
