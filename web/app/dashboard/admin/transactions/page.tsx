import { CircleCheckIcon, SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { paymentStatuses } from "@/components/orders/order-badges";
import { PaymentTable } from "@/components/orders/payment-list";
import { SaleLink } from "@/components/orders/sale-link";
import { Pages } from "@/components/pages";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatPrice } from "@/lib/format";
import { filtersUrl } from "@/lib/listings";
import type { FailedRefund, Payment } from "@/lib/orders";
import { apiGetPage, type PageMeta } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";
import { RetryRefundButton } from "./retry-refund-button";

export const metadata: Metadata = { title: "Transactions" };

const PATH = "/dashboard/admin/transactions";
// refundPage is the page of the refunds that need attention; page is the page of the payments.
const FILTERS = ["status", "from", "to", "page", "refundPage"] as const;
type Filters = Partial<Record<(typeof FILTERS)[number], string>>;

const sources = {
  "auto-refund": "Automatic refund",
  "duplicate-payment": "Paid twice",
  "refund-request": "Refund request",
};

export default async function TransactionsPage({ searchParams }: PageProps<"/dashboard/admin/transactions">) {
  await guardDashboard(PATH);
  const params = await searchParams;
  const filters: Filters = Object.fromEntries(
    FILTERS.map((name) => [name, [params[name]].flat()[0]?.trim()]).filter(([, value]) => value),
  );
  const { status, from, to } = filters;

  return (
    <>
      <PageTitle title="Transactions" text="Every payment on the site, and the refunds that Stripe did not accept." />
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Refunds that need attention</h2>
        <Suspense fallback={<Skeleton className="h-24 rounded-xl" />}>
          <FailedRefunds filters={filters} />
        </Suspense>
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">All payments</h2>
        {/* The key fills the form again when the URL changes, for example with the back button. */}
        <Form
          key={JSON.stringify(filters)}
          action={PATH}
          scroll={false}
          className="grid grid-cols-2 items-end gap-4 rounded-xl border bg-card p-4 lg:grid-cols-4"
        >
          <div className="col-span-2 lg:col-span-1">
            <SelectField name="status" label="Status" defaultValue={status}>
              <NativeSelectOption value="">Any status</NativeSelectOption>
              {(["pending", "paid", "failed", "refunded"] as const).map((value) => (
                <NativeSelectOption key={value} value={value}>
                  {paymentStatuses[value].label}
                </NativeSelectOption>
              ))}
            </SelectField>
          </div>
          <TextField name="from" label="From" type="date" defaultValue={from} />
          <TextField name="to" label="To" type="date" defaultValue={to} />
          <div className="col-span-2 flex gap-4 lg:col-span-1">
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
          <Payments filters={filters} />
        </Suspense>
      </section>
    </>
  );
}

async function FailedRefunds({ filters }: { filters: Filters }) {
  const { data, meta } = await apiGetPage<FailedRefund>(
    filtersUrl("/admin/refunds/needs-attention", { page: filters.refundPage }),
  );
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, refundPage: String(page) });
  // For example after refunding the only one of the last page.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  if (!data.length) {
    return <EmptyState icon={CircleCheckIcon} text="No refunds need attention" />;
  }

  return (
    <>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Refund</TableHead>
              <TableHead className="hidden lg:table-cell">Amount</TableHead>
              <TableHead className="hidden lg:table-cell">Paid</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((refund) => (
              <TableRow key={refund.paymentId}>
                <TableCell className="space-y-0.5 pl-4 whitespace-normal">
                  <SaleLink isAdmin orderId={refund.orderId} title={`Order ${refund.orderId}`} />
                  <p className="text-sm text-muted-foreground">{sources[refund.source]}</p>
                  <p className="text-sm text-destructive wrap-anywhere">{refund.refundError}</p>
                  {/* On small screens the other columns are hidden, so their values are here. */}
                  <p className="text-sm text-muted-foreground lg:hidden">
                    {formatPrice(refund.amount)} · {formatDateTime(refund.createdAt)}
                  </p>
                </TableCell>
                <TableCell className="hidden lg:table-cell">{formatPrice(refund.amount)}</TableCell>
                <TableCell className="hidden lg:table-cell">{formatDateTime(refund.createdAt)}</TableCell>
                <TableCell className="pr-4">
                  <RetryRefundButton refund={refund} />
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

async function Payments({ filters }: { filters: Filters }) {
  const { status, from, to, page } = filters;
  const { data, meta } = await apiGetPage<Payment>(filtersUrl("/admin/transactions", { status, from, to, page }));
  const { revenue = 0 } = meta as PageMeta & { revenue?: number }; // missing after an invalid filter
  const pageUrl = (page: number) => filtersUrl(PATH, { ...filters, page: String(page) });
  // For example after a refund, while filtering on paid payments.
  if (!data.length && meta.total) redirect(pageUrl(meta.totalPages));

  return (
    <>
      <Card className="gap-1 px-4">
        <p className="text-sm text-muted-foreground">Revenue{(from || to) && " of these days"}, without refunds</p>
        <p className="text-2xl font-semibold">{formatPrice(revenue)}</p>
      </Card>
      {data.length ? (
        <>
          <p className="text-sm text-muted-foreground">{meta.total === 1 ? "1 payment" : `${meta.total} payments`}</p>
          <PaymentTable payments={data} side="admin" />
          <Pages {...meta} url={pageUrl} />
        </>
      ) : (
        <EmptyState text="No payments found" />
      )}
    </>
  );
}
