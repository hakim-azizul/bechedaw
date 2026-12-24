import { Suspense } from "react";
import { cardGrid, CategoryCard, CategoryCardSkeleton } from "@/components/category-card";
import { StaggerItem } from "@/components/motion";
import { PageHeader } from "@/components/section-header";
import { getCategories } from "@/lib/categories";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Categories",
  description: "Browse pre-owned goods by category on Bechedaw.com: electronics, furniture, fashion, books and more.",
  path: "/categories",
});

export default function CategoriesPage() {
  return (
    <>
      <PageHeader title="Categories" text="Choose a category to see what is for sale." />
      <div className="page-container pt-10 pb-14 lg:pt-12 lg:pb-24">
        <Suspense fallback={<LoadingGrid />}>
          <CategoryGrid />
        </Suspense>
      </div>
    </>
  );
}

async function CategoryGrid() {
  const categories = await getCategories({ activeOnly: true });
  if (!categories.length) return <p className="text-muted-foreground">No categories yet.</p>;

  return (
    <div className={cardGrid}>
      {categories.map((category, index) => (
        <StaggerItem key={category._id} index={index}>
          <CategoryCard category={category} index={index} />
        </StaggerItem>
      ))}
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className={cardGrid}>
      {Array.from({ length: 8 }, (_, index) => (
        <CategoryCardSkeleton key={index} />
      ))}
    </div>
  );
}
