import type { Metadata } from "next";
import { Suspense } from "react";
import { cardGrid, CategoryCard, CategoryCardSkeleton } from "@/components/category-card";
import { StaggerItem } from "@/components/motion";
import { getCategories } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse pre-owned goods by category on Bechedaw.com.",
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl">Categories</h1>
      <p className="mt-2 mb-8 text-muted-foreground">Choose a category to see what is for sale.</p>
      <Suspense fallback={<LoadingGrid />}>
        <CategoryGrid />
      </Suspense>
    </div>
  );
}

async function CategoryGrid() {
  const categories = await getCategories({ activeOnly: true });
  if (!categories.length) return <p className="text-muted-foreground">No categories yet.</p>;

  return (
    <div className={cardGrid}>
      {categories.map((category, index) => (
        <StaggerItem key={category._id} index={index}>
          <CategoryCard category={category} />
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
