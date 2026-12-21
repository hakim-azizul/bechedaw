import { StarIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { ListingFilters, SortSelect } from "@/components/listings/listing-filters";
import { StatusBadge } from "@/components/listings/status-badge";
import { Pages } from "@/components/pages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCategories } from "@/lib/categories";
import { formatDate, formatPrice } from "@/lib/format";
import { filtersUrl, readFilters, searchListings, type Filters, type Listing } from "@/lib/listings";
import { getToken } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";
import { ListingActions } from "./listing-actions";

export const metadata: Metadata = { title: "Manage Listings" };

const PATH = "/dashboard/admin/listings";

export default async function ManageListingsPage({ searchParams }: PageProps<"/dashboard/admin/listings">) {
  await guardDashboard(PATH);
  const filters = readFilters(await searchParams, true);

  return (
    <>
      <PageTitle title="Manage Listings" text="Approve, reject, feature and remove listings." />
      <ListingFilters path={PATH} filters={filters} categories={await getCategories({ activeOnly: false })} isAdmin />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="link" className="px-0">
          <Link href={PATH}>Clear filters</Link>
        </Button>
        <SortSelect path={PATH} filters={filters} />
      </div>
      <Suspense key={JSON.stringify(filters)} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Listings filters={filters} />
      </Suspense>
    </>
  );
}

async function Listings({ filters }: { filters: Filters }) {
  const { data, meta } = await searchListings(filters, await getToken());
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, page: String(page) });
  // For example after approving the only pending listing of the last page.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  if (!data.length) {
    return <EmptyState text="No listings found" />;
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {meta.total === 1 ? "1 listing" : `${meta.total} listings`}
        {filters.sellerId && ` by ${data[0].seller.name}`}
      </p>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Title</TableHead>
              <TableHead className="hidden lg:table-cell">Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Created</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((listing) => (
              <ListingRow key={listing._id} listing={listing} />
            ))}
          </TableBody>
        </Table>
      </Card>
      <Pages {...meta} url={pageUrl} />
    </>
  );
}

function ListingRow({ listing }: { listing: Listing }) {
  const { title, images, price, status, isFeatured, createdAt, rejectionReason, seller, category } = listing;

  return (
    <TableRow>
      <TableCell className="pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <div className="relative hidden aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-md bg-secondary sm:block">
            <Image src={images[0]} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="min-w-0 space-y-0.5 wrap-anywhere">
            <p className="font-medium">{title}</p>
            <p className="text-sm text-muted-foreground">
              {seller.name} · {category.name}
            </p>
            {/* On small screens the other columns are hidden, so their values are here. */}
            <p className="text-sm text-muted-foreground lg:hidden">
              {formatPrice(price)} · {formatDate(createdAt)}
            </p>
            {status === "rejected" && <p className="text-sm text-destructive">Reason: {rejectionReason}</p>}
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatPrice(price)}</TableCell>
      <TableCell>
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={status} />
          {isFeatured && (
            <Badge variant="featured">
              <StarIcon aria-hidden />
              Featured
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatDate(createdAt)}</TableCell>
      <TableCell className="pr-4">
        <ListingActions listing={listing} />
      </TableCell>
    </TableRow>
  );
}
