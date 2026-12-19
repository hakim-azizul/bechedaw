import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LinkTabs } from "@/components/link-tabs";
import { OrderBadge, orderStatuses, PaymentBadge } from "@/components/orders/order-badges";
import { PurchaseMenu } from "@/components/orders/purchase-actions";
import { Pages, readPage } from "@/components/pages";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";
import { apiGetPage } from "@/lib/server-api";

// Everything the logged-in user bought. `path` is the page that shows it, because buyers and approved
// sellers have this list at different addresses.
export async function Purchases({
  path,
  searchParams,
}: {
  path: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const status = ORDER_STATUSES.find((value) => value === query.status);
  const page = readPage(query.page);

  return (
    <>
      <LinkTabs
        label="Filter by order status"
        tabs={[
          { href: path, label: "All", active: !status },
          ...ORDER_STATUSES.map((value) => ({
            href: `${path}?status=${value}`,
            label: orderStatuses[value].label,
            active: value === status,
          })),
        ]}
      />
      <Suspense key={`${status} ${page}`} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Orders path={path} status={status} page={page} />
      </Suspense>
    </>
  );
}

async function Orders({ path, status, page }: { path: string; status?: OrderStatus; page: number }) {
  const query = new URLSearchParams({ ...(status && { status }), page: String(page) });
  const { data, meta } = await apiGetPage<Order>(`/orders/mine?${query}`);

  if (!data.length) {
    return (
      <Card className="items-center py-16 text-center">
        <p className="text-muted-foreground">{status || page > 1 ? "No orders found here." : "No orders yet"}</p>
        <Button asChild>
          {status || page > 1 ? <Link href={path}>Show all orders</Link> : <Link href="/listings">Browse listings</Link>}
        </Button>
      </Card>
    );
  }

  return (
    <>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Item</TableHead>
              <TableHead className="hidden lg:table-cell">Amount</TableHead>
              <TableHead className="hidden sm:table-cell">Payment</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="hidden lg:table-cell">Ordered</TableHead>
              <TableHead className="w-0 pr-4">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((order) => (
              <OrderRow key={order._id} order={order} />
            ))}
          </TableBody>
        </Table>
      </Card>
      <Pages
        {...meta}
        url={(number) => `${path}?${new URLSearchParams({ ...(status && { status }), page: String(number) })}`}
      />
    </>
  );
}

function OrderRow({ order }: { order: Order }) {
  const { _id, snapshot, amount, status, paymentStatus, createdAt } = order;

  return (
    <TableRow>
      <TableCell className="pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <div className="relative hidden aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-md bg-secondary sm:block">
            <Image src={snapshot.image} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <Link
              href={`/dashboard/user/orders/${_id}`}
              className="font-medium wrap-anywhere underline-offset-4 hover:underline"
            >
              {snapshot.title}
            </Link>
            <p className="text-sm text-muted-foreground wrap-anywhere">ID {_id}</p>
            {/* On small screens the other columns are hidden, so their values are here. */}
            <p className="text-sm text-muted-foreground lg:hidden">
              {formatPrice(amount)} · {formatDate(createdAt)}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 sm:hidden">
              <OrderBadge status={status} />
              <PaymentBadge paymentStatus={paymentStatus} />
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatPrice(amount)}</TableCell>
      <TableCell className="hidden sm:table-cell">
        <PaymentBadge paymentStatus={paymentStatus} />
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <OrderBadge status={status} />
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatDate(createdAt)}</TableCell>
      <TableCell className="pr-4">
        <PurchaseMenu order={order} />
      </TableCell>
    </TableRow>
  );
}
