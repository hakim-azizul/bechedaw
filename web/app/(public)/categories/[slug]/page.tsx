import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl">{category.name}</h1>
      <p className="mt-2 mb-8 text-muted-foreground">{category.description}</p>
      <ListingBrowser path={`/categories/${category.slug}`} filters={filters} categoryId={category._id} />
    </div>
  );
}
