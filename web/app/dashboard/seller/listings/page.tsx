import { PlusIcon, SearchXIcon, TagIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/listings/status-badge";
import { ListToolbar, ToolbarSelect } from "@/components/list-toolbar";
import { Pages } from "@/components/pages";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import { LIST_SORTS, readParams } from "@/lib/list";
import { filtersUrl, type Listing } from "@/lib/listings";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";
import { ListingActions } from "./listing-actions";

export const metadata: Metadata = { title: "My Listings" };

const PATH = "/dashboard/seller/listings";
const STATUSES = { pending: "Pending", approved: "Approved", rejected: "Rejected", sold: "Sold" };
type Filters = Partial<Record<"status" | "sort" | "page", string>>;

export default async function MyListingsPage({ searchParams }: PageProps<"/dashboard/seller/listings">) {
  await guardDashboard(PATH);
  const filters: Filters = readParams(await searchParams, ["status", "sort", "page"]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="My Listings" text="Buyers only see approved listings." />
        <CreateButton />
      </div>
      <ListToolbar path={PATH} values={filters} sorts={LIST_SORTS.listings}>
        <ToolbarSelect name="status" label="Status" value={filters.status} options={STATUSES} any="Any" />
      </ListToolbar>
      <Suspense key={JSON.stringify(filters)} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Listings filters={filters} />
      </Suspense>
    </>
  );
}

async function Listings({ filters }: { filters: Filters }) {
  const { data, meta } = await apiGetPage<Listing>(filtersUrl("/listings/mine", filters));
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, page: String(page) });
  // For example after deleting the only listing of the last page.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  if (!data.length && (filters.status || Number(filters.page) > 1)) {
    return <EmptyState icon={SearchXIcon} text="No listings found" href={PATH} action="Show all listings" />;
  }
  if (!data.length) {
    return (
      <EmptyState icon={TagIcon} text="No listings yet">
        <CreateButton />
      </EmptyState>
    );
  }

  return (
    <>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Title</TableHead>
              <TableHead className="hidden lg:table-cell">Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Views</TableHead>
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
  const { title, images, price, status, views, createdAt, rejectionReason } = listing;

  return (
    <TableRow>
      <TableCell className="pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <div className="relative hidden aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-md bg-secondary sm:block">
            <Image src={images[0]} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="font-medium wrap-anywhere">{title}</p>
            {/* On small screens the other columns are hidden, so their values are here. */}
            <p className="text-sm text-muted-foreground lg:hidden">
              {formatPrice(price)} · {views} views · {formatDate(createdAt)}
            </p>
            {status === "rejected" && (
              <p className="text-sm text-destructive wrap-anywhere">Reason: {rejectionReason}</p>
            )}
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatPrice(price)}</TableCell>
      <TableCell>
        <StatusBadge status={status} />
      </TableCell>
      <TableCell className="hidden lg:table-cell">{views}</TableCell>
      <TableCell className="hidden lg:table-cell">{formatDate(createdAt)}</TableCell>
      <TableCell className="pr-4">
        <ListingActions listing={listing} />
      </TableCell>
    </TableRow>
  );
}

function CreateButton() {
  return (
    <Button asChild>
      <Link href={`${PATH}/create`}>
        <PlusIcon aria-hidden />
        Create listing
      </Link>
    </Button>
  );
}
