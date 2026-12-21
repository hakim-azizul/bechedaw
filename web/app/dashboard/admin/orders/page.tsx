import { SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { LinkTabs } from "@/components/link-tabs";
import { orderStatuses, paymentStatuses } from "@/components/orders/order-badges";
import { OrderTable } from "@/components/orders/order-list";
import { Pages } from "@/components/pages";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { filtersUrl } from "@/lib/listings";
import { ORDER_STATUSES, type Order } from "@/lib/orders";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Manage Orders" };

const PATH = "/dashboard/admin/orders";
// sellerId and buyerId have no field: Manage Sellers and Manage Users link here with them.
const FILTERS = ["q", "status", "paymentStatus", "refundStatus", "from", "to", "sellerId", "buyerId", "page"] as const;
type Filters = Partial<Record<(typeof FILTERS)[number], string>>;

export default async function ManageOrdersPage({ searchParams }: PageProps<"/dashboard/admin/orders">) {
  await guardDashboard(PATH);
  const params = await searchParams;
  const filters: Filters = Object.fromEntries(
    FILTERS.map((name) => [name, [params[name]].flat()[0]?.trim()]).filter(([, value]) => value),
  );
  const { q, status, paymentStatus, refundStatus, from, to, sellerId, buyerId } = filters;

  return (
    <>
      <PageTitle title="Manage Orders" text="Every order on the site. Decide about refund requests here." />
      <LinkTabs
        label="Filter by refund request"
        tabs={[
          { href: PATH, label: "All orders", active: !refundStatus },
          { href: `${PATH}?refundStatus=pending`, label: "Refund requested", active: refundStatus === "pending" },
        ]}
      />
      {/* The key fills the form again when the URL changes, for example with the back button. */}
      <Form
        key={JSON.stringify(filters)}
        action={PATH}
        scroll={false}
        role="search"
        className="grid grid-cols-2 items-end gap-4 rounded-xl border bg-card p-4 lg:grid-cols-4"
      >
        <div className="col-span-2 lg:col-span-4">
          <TextField
            name="q"
            label="Search"
            type="search"
            maxLength={100}
            placeholder="Order ID, or name or email of the buyer or seller"
            defaultValue={q}
          />
        </div>
        <SelectField name="status" label="Order status" defaultValue={status}>
          <NativeSelectOption value="">Any status</NativeSelectOption>
          {ORDER_STATUSES.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {orderStatuses[value].label}
            </NativeSelectOption>
          ))}
        </SelectField>
        <SelectField name="paymentStatus" label="Payment" defaultValue={paymentStatus}>
          <NativeSelectOption value="">Any payment</NativeSelectOption>
          {(["unpaid", "paid", "failed", "refunded"] as const).map((value) => (
            <NativeSelectOption key={value} value={value}>
              {paymentStatuses[value].label}
            </NativeSelectOption>
          ))}
        </SelectField>
        <TextField name="from" label="From" type="date" defaultValue={from} />
        <TextField name="to" label="To" type="date" defaultValue={to} />
        {refundStatus && <input type="hidden" name="refundStatus" value={refundStatus} />}
        {sellerId && <input type="hidden" name="sellerId" value={sellerId} />}
        {buyerId && <input type="hidden" name="buyerId" value={buyerId} />}
        <div className="col-span-2 flex gap-4 lg:col-span-4">
          <Button type="submit">
            <SearchIcon />
            Search
          </Button>
          <Button asChild variant="link">
            <Link href={PATH}>Clear filters</Link>
          </Button>
        </div>
      </Form>
      <Suspense key={`list ${JSON.stringify(filters)}`} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Orders filters={filters} />
      </Suspense>
    </>
  );
}

async function Orders({ filters }: { filters: Filters }) {
  const { data, meta } = await apiGetPage<Order>(filtersUrl("/orders", filters));
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, page: String(page) });
  // For example after a refund, while filtering on paid orders.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  if (!data.length) {
    return <Card className="items-center py-16 text-muted-foreground">No orders found</Card>;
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
