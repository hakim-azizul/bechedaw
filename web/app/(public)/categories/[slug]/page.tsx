import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/section-header";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { getCategory } from "@/lib/categories";
import { readFilters } from "@/lib/listings";
import { breadcrumbs, JsonLd, noIndex, pageMetadata, shorten } from "@/lib/seo";

type Props = PageProps<"/categories/[slug]">;

// The share tags show the category photo. getCategory is cached, so this and the page make one request.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return { title: "Category not found", robots: noIndex };

  return pageMetadata({
    title: category.name,
    description: shorten(
      category.description ?? `Pre-owned ${category.name.toLowerCase()} for sale across Bangladesh on Bechedaw.com.`,
    ),
    path: `/categories/${category.slug}`,
    image: category.image ?? undefined,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();

  // The page itself decides the category, so one in the URL is ignored.
  const filters = readFilters({ ...(await searchParams), categoryId: "" });

  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: "Categories", path: "/categories" },
          { name: category.name, path: `/categories/${category.slug}` },
        ])}
      />
      <PageHeader title={category.name} text={category.description} />
      <div className="page-container pt-10 pb-14 lg:pt-12 lg:pb-24">
        <ListingBrowser path={`/categories/${category.slug}`} filters={filters} categoryId={category._id} />
      </div>
    </>
  );
}
