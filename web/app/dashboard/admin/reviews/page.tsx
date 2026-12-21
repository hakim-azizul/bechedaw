import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { ListToolbar, ToolbarSelect } from "@/components/list-toolbar";
import { SaleLink } from "@/components/orders/sale-link";
import { Pages } from "@/components/pages";
import { Stars } from "@/components/reviews/review-card";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { LIST_SORTS, readParams } from "@/lib/list";
import { filtersUrl } from "@/lib/listings";
import type { AdminReview } from "@/lib/reviews";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";
import { RemoveReviewButton } from "./remove-review-button";

export const metadata: Metadata = { title: "Manage Reviews" };

const PATH = "/dashboard/admin/reviews";
const FILTERS = ["q", "rating", "sort", "page"] as const;
const RATINGS = [5, 4, 3, 2, 1].map((value): [string, string] => [String(value), value === 1 ? "1 star" : `${value} stars`]);
type Filters = Partial<Record<(typeof FILTERS)[number], string>>;

export default async function ManageReviewsPage({ searchParams }: PageProps<"/dashboard/admin/reviews">) {
  await guardDashboard(PATH);
  const filters: Filters = readParams(await searchParams, FILTERS);

  return (
    <>
      <PageTitle title="Manage Reviews" text="Every review on the site. Remove the ones that are abusive or fake." />
      <ListToolbar
        path={PATH}
        values={filters}
        search="Comment, or buyer or seller name or email"
        sorts={LIST_SORTS.rating}
      >
        <ToolbarSelect name="rating" label="Rating" value={filters.rating} options={RATINGS} any="Any" />
      </ListToolbar>
      <Suspense key={`list ${JSON.stringify(filters)}`} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Reviews filters={filters} />
      </Suspense>
    </>
  );
}

async function Reviews({ filters }: { filters: Filters }) {
  const { data, meta } = await apiGetPage<AdminReview>(filtersUrl("/reviews", filters));
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, page: String(page) });
  // For example after removing the only review of the last page.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  if (!data.length) {
    return <EmptyState text="No reviews found" />;
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">{meta.total === 1 ? "1 review" : `${meta.total} reviews`}</p>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Review</TableHead>
              <TableHead className="hidden lg:table-cell">Buyer and seller</TableHead>
              <TableHead className="hidden lg:table-cell">Written</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((review) => (
              <TableRow key={review._id}>
                <TableCell className="space-y-1 pl-4 whitespace-normal">
                  <Stars rating={review.rating} />
                  <p className="wrap-anywhere whitespace-pre-line">{review.comment}</p>
                  <SaleLink isAdmin orderId={review.orderId} title={review.title} />
                  {/* On small screens the other columns are hidden, so their values are here. */}
                  <p className="text-sm text-muted-foreground wrap-anywhere lg:hidden">
                    Buyer: {review.reviewer.name}, Seller: {review.seller.name} · {formatDate(review.createdAt)}
                  </p>
                </TableCell>
                <TableCell className="hidden whitespace-normal lg:table-cell">
                  <p className="wrap-anywhere">Buyer: {review.reviewer.name}</p>
                  <p className="wrap-anywhere text-muted-foreground">Seller: {review.seller.name}</p>
                </TableCell>
                <TableCell className="hidden lg:table-cell">{formatDate(review.createdAt)}</TableCell>
                <TableCell className="pr-4">
                  <RemoveReviewButton review={review} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Pages {...meta} url={pageUrl} />
    </>
  );
}
