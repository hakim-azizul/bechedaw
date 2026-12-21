import { SearchXIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { cardGrid } from "@/components/category-card";
import { ListingCard, ListingCardSkeleton } from "@/components/listings/listing-card";
import { FilterChips, ListingFilters, SortSelect } from "@/components/listings/listing-filters";
import { StaggerItem } from "@/components/motion";
import { Pages } from "@/components/pages";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { CONDITIONS, filtersUrl, searchListings, type Filters } from "@/lib/listings";

type Props = { path: string; filters: Filters };

// Filters, sorting, results and pages. Browse passes `categories` to choose from; a category page
// passes its own `categoryId`.
export function ListingBrowser({
  path,
  filters,
  categories,
  categoryId,
}: Props & { categories?: Category[]; categoryId?: string }) {
  const search = { ...filters, ...(categoryId && { categoryId }) };
  const results = searchListings(search); // one request, used in two places below
  const key = JSON.stringify(search); // shows the skeleton again for every new search

  return (
    <div className="space-y-6">
      <ListingFilters path={path} filters={filters} categories={categories} />
      <ActiveFilters path={path} filters={filters} categories={categories} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="status" className="text-sm text-muted-foreground">
          <Suspense key={key} fallback={<Skeleton className="inline-block h-4 w-24 align-middle" />}>
            <ResultCount results={results} />
          </Suspense>
        </div>
        <SortSelect path={path} filters={filters} />
      </div>
      <Suspense key={key} fallback={<LoadingGrid />}>
        <Results results={results} path={path} filters={filters} />
      </Suspense>
    </div>
  );
}

type SearchResults = { results: ReturnType<typeof searchListings> };

async function ResultCount({ results }: SearchResults) {
  const { total } = (await results).meta;
  return total === 1 ? "1 listing" : `${total} listings`;
}

async function Results({ results, path, filters }: SearchResults & Props) {
  const { data, meta } = await results;

  if (!data.length) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <SearchXIcon className="size-10 text-muted-foreground" aria-hidden />
        <p className="text-lg">No listings found</p>
        <Button asChild variant="outline">
          <Link href={path}>Clear filters</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className={cardGrid}>
        {data.map((listing, index) => (
          <StaggerItem key={listing._id} index={index}>
            <ListingCard listing={listing} />
          </StaggerItem>
        ))}
      </div>
      <Pages {...meta} url={(page) => filtersUrl(path, { ...filters, page: String(page) })} />
    </>
  );
}

// One chip per filter; clicking it removes that filter.
function ActiveFilters({ path, filters, categories }: Props & { categories?: Category[] }) {
  const { q, categoryId, minPrice, maxPrice, condition, location } = filters;
  const chips: Filters = {
    ...(q && { q: `“${q}”` }),
    ...(categoryId && { categoryId: categories?.find(({ _id }) => _id === categoryId)?.name ?? "Category" }),
    ...(condition && { condition: CONDITIONS[condition as keyof typeof CONDITIONS] ?? condition }),
    ...(minPrice && { minPrice: `From ${formatPrice(Number(minPrice))}` }),
    ...(maxPrice && { maxPrice: `Up to ${formatPrice(Number(maxPrice))}` }),
    ...(location && { location }),
  };

  return (
    <FilterChips
      path={path}
      chips={Object.entries(chips).map(([name, label]) => {
        const rest = Object.fromEntries(Object.entries(filters).filter(([key]) => key !== name && key !== "page"));
        return { name, label, href: filtersUrl(path, rest) };
      })}
    />
  );
}

function LoadingGrid() {
  return (
    <div className={cardGrid}>
      {Array.from({ length: 8 }, (_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  );
}
