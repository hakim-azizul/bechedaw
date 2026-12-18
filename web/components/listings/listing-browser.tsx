import { SearchXIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { cardGrid } from "@/components/category-card";
import { ListingCard, ListingCardSkeleton } from "@/components/listings/listing-card";
import { ListingFilters, SortSelect } from "@/components/listings/listing-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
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
        {data.map((listing) => (
          <ListingCard key={listing._id} listing={listing} />
        ))}
      </div>
      {meta.totalPages > 1 && <Pages path={path} filters={filters} {...meta} />}
    </>
  );
}

function Pages({ path, filters, page, totalPages }: Props & { page: number; totalPages: number }) {
  const url = (number: number) => filtersUrl(path, { ...filters, page: String(number) });
  // The first, the last, and the pages around the current one.
  const shown = [...new Set([1, page - 1, page, page + 1, totalPages])].filter((n) => n >= 1 && n <= totalPages);

  return (
    <Pagination className="pt-4">
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious href={url(page - 1)} />
          </PaginationItem>
        )}
        {shown.map((number, index) => (
          <PaginationItem key={number} className="flex items-center">
            {index > 0 && number - shown[index - 1] > 1 && <PaginationEllipsis />}
            <PaginationLink href={url(number)} isActive={number === page} aria-label={`Page ${number}`}>
              {number}
            </PaginationLink>
          </PaginationItem>
        ))}
        {page < totalPages && (
          <PaginationItem>
            <PaginationNext href={url(page + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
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
  if (!Object.keys(chips).length) return null;

  return (
    <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2">
      {Object.entries(chips).map(([name, label]) => {
        const rest = Object.fromEntries(
          Object.entries(filters).filter(([key]) => key !== name && key !== "page"),
        );
        return (
          <li key={name} className="max-w-full">
            <Badge asChild variant="secondary" className="h-8 max-w-full px-3">
              <Link href={filtersUrl(path, rest)} scroll={false} aria-label={`Remove filter: ${label}`}>
                <span className="truncate">{label}</span>
                <XIcon aria-hidden />
              </Link>
            </Badge>
          </li>
        );
      })}
      <li>
        <Button asChild variant="link" className="px-2">
          <Link href={path} scroll={false}>
            Clear all
          </Link>
        </Button>
      </li>
    </ul>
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
