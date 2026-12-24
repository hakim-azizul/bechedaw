import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { ListToolbar, ToolbarInput, ToolbarSelect } from "@/components/list-toolbar";
import { orderStatuses, paymentStatuses } from "@/components/orders/order-badges";
import { OrderTable } from "@/components/orders/order-list";
import { Pages } from "@/components/pages";
import { Skeleton } from "@/components/ui/skeleton";
import { LIST_SORTS, readParams } from "@/lib/list";
import { filtersUrl } from "@/lib/listings";
import { ORDER_STATUSES, type Order } from "@/lib/orders";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Manage Orders" };

const PATH = "/dashboard/admin/orders";
// sellerId and buyerId have no field: Manage Sellers and Manage Users link here with them.
const FILTERS = ["q", "status", "paymentStatus", "refundStatus", "from", "to", "sort", "sellerId", "buyerId", "page"] as const;
type Filters = Partial<Record<(typeof FILTERS)[number], string>>;

const label = (statuses: Record<string, { label: string }>, values: readonly string[]) =>
  Object.fromEntries(values.map((value) => [value, statuses[value].label]));

export default async function ManageOrdersPage({ searchParams }: PageProps<"/dashboard/admin/orders">) {
  await guardDashboard(PATH);
  const filters: Filters = readParams(await searchParams, FILTERS);
  const { status, paymentStatus, refundStatus, from, to, sellerId, buyerId } = filters;

  return (
    <>
      <PageTitle title="Manage Orders" text="Every order on the site. Decide about refund requests here." />
      <ListToolbar
        path={PATH}
        values={filters}
        search="Order ID, or buyer or seller name or email"
        sorts={LIST_SORTS.amount}
        hidden={{ sellerId, buyerId }}
      >
        <ToolbarSelect name="status" label="Status" value={status} options={label(orderStatuses, ORDER_STATUSES)} any="Any" />
        <ToolbarSelect
          name="paymentStatus"
          label="Payment"
          value={paymentStatus}
          options={label(paymentStatuses, ["unpaid", "paid", "failed", "refunded"])}
          any="Any"
        />
        <ToolbarSelect name="refundStatus" label="Refund" value={refundStatus} options={{ pending: "Requested" }} any="Any" />
        <ToolbarInput name="from" label="From" type="date" defaultValue={from} />
        <ToolbarInput name="to" label="To" type="date" defaultValue={to} />
      </ListToolbar>
      <Suspense key={`list ${JSON.stringify(filters)}`} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Orders filters={filters} />
      </Suspense>
    </>
  );
}

async function Orders({ filters }: { filters: Filters }) {
  const { data, meta } = await apiGetPage<Order>(filtersUrl("/orders", filters));
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, page: String(page) });
  // After an action the last page can be empty; then the new last page opens.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  if (!data.length) {
    return <EmptyState text="No orders found" />;
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {meta.total === 1 ? "1 order" : `${meta.total} orders`}
        {filters.sellerId && ` sold by ${data[0].seller.name}`}
        {filters.buyerId && ` placed by ${data[0].buyer.name}`}
      </p>
      <OrderTable orders={data} side="admin" />
      <Pages {...meta} url={pageUrl} />
    </>
  );
}
