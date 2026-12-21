import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LinkTabs } from "@/components/link-tabs";
import { AdminOrderMenu } from "@/components/orders/admin-order-menu";
import { OrderMenu, type Side } from "@/components/orders/order-actions";
import { OrderBadge, orderStatuses, PaymentBadge, RefundBadge } from "@/components/orders/order-badges";
import { PaymentList } from "@/components/orders/payment-list";
import { Pages, readPage } from "@/components/pages";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";
import { apiGetPage } from "@/lib/server-api";

// What the logged-in user bought (side "buyer") or sold (side "seller"). `path` is the page that shows
// it, because buyers and approved sellers have their purchases at different addresses.
export async function OrderList({
  side,
  path,
  searchParams,
}: {
  side: Side;
  path: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  // Sellers never see an order that is not paid yet (BR-ORDER-15).
  const statuses = ORDER_STATUSES.filter((value) => side === "buyer" || value !== "pending");
  const status = statuses.find((value) => value === query.status);
  const page = readPage(query.page);
  const isPayments = query.tab === "payments";
  const views = (
    <LinkTabs
      label="View"
      tabs={[
        { href: path, label: "Orders", active: !isPayments },
        { href: `${path}?tab=payments`, label: "Payments", active: isPayments },
      ]}
    />
  );
  if (isPayments) {
    return (
      <>
        {views}
        <Suspense key={page} fallback={<Skeleton className="h-96 rounded-xl" />}>
          <PaymentList side={side} path={path} page={page} />
        </Suspense>
      </>
    );
  }

  return (
    <>
      {views}
      <LinkTabs
        label="Filter by order status"
        tabs={[
          { href: path, label: "All", active: !status },
          ...statuses.map((value) => ({
            href: `${path}?status=${value}`,
            label: orderStatuses[value].label,
            active: value === status,
          })),
        ]}
      />
      <Suspense key={`${status} ${page}`} fallback={<Skeleton className="h-96 rounded-xl" />}>
        <Orders side={side} path={path} status={status} page={page} />
      </Suspense>
    </>
  );
}

async function Orders({
  side,
  path,
  status,
  page,
}: {
  side: Side;
  path: string;
  status?: OrderStatus;
  page: number;
}) {
  const query = new URLSearchParams({ ...(status && { status }), page: String(page) });
  const { data, meta } = await apiGetPage<Order>(`/orders/${side === "buyer" ? "mine" : "sales"}?${query}`);

  if (!data.length) {
    const empty =
      status || page > 1
        ? { text: "No orders found here.", href: path, label: "Show all orders" }
        : side === "buyer"
          ? { text: "No orders yet", href: "/listings", label: "Browse listings" }
          : { text: "No sales yet", href: "/dashboard/seller/listings", label: "My Listings" };
    return (
      <Card className="items-center py-16 text-center">
        <p className="text-muted-foreground">{empty.text}</p>
        <Button asChild>
          <Link href={empty.href}>{empty.label}</Link>
        </Button>
      </Card>
    );
  }

  return (
    <>
      <OrderTable orders={data} side={side} />
      <Pages
        {...meta}
        url={(number) => `${path}?${new URLSearchParams({ ...(status && { status }), page: String(number) })}`}
      />
    </>
  );
}

// Manage Orders shows the same table, with both the buyer and the seller.
export function OrderTable({ orders, side }: { orders: Order[]; side: Side | "admin" }) {
  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Item</TableHead>
            {side !== "buyer" && (
              <TableHead className="hidden lg:table-cell">{side === "seller" ? "Buyer" : "Buyer and seller"}</TableHead>
            )}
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
          {orders.map((order) => (
            <OrderRow key={order._id} order={order} side={side} />
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

function OrderRow({ order, side }: { order: Order; side: Side | "admin" }) {
  const { _id, snapshot, amount, status, paymentStatus, createdAt, buyerContact, buyer, seller } = order;
  const people = {
    buyer: null,
    seller: [buyerContact.name, buyerContact.phone],
    admin: [`Buyer: ${buyer.name}`, `Seller: ${seller.name}`],
  }[side];

  return (
    <TableRow>
      <TableCell className="pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <div className="relative hidden aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-md bg-secondary sm:block">
            <Image src={snapshot.image} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="min-w-0 space-y-0.5">
            {side === "buyer" ? (
              <Link
                href={`/dashboard/user/orders/${_id}`}
                className="font-medium wrap-anywhere underline-offset-4 hover:underline"
              >
                {snapshot.title}
              </Link>
            ) : (
              <p className="font-medium wrap-anywhere">{snapshot.title}</p>
            )}
            <p className="text-sm text-muted-foreground wrap-anywhere">ID {_id}</p>
            {/* On small screens the other columns are hidden, so their values are here. */}
            <p className="text-sm text-muted-foreground lg:hidden">
              {formatPrice(amount)} · {formatDate(createdAt)}
            </p>
            {people && (
              <p className="text-sm text-muted-foreground wrap-anywhere lg:hidden">{people.join(", ")}</p>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1 sm:hidden">
              <OrderBadge status={status} />
              <PaymentBadge paymentStatus={paymentStatus} />
              <RefundBadge {...order} />
            </div>
          </div>
        </div>
      </TableCell>
      {people && (
        <TableCell className="hidden whitespace-normal lg:table-cell">
          <p className="wrap-anywhere">{people[0]}</p>
          <p className="wrap-anywhere text-muted-foreground">{people[1]}</p>
        </TableCell>
      )}
      <TableCell className="hidden lg:table-cell">{formatPrice(amount)}</TableCell>
      <TableCell className="hidden sm:table-cell">
        <PaymentBadge paymentStatus={paymentStatus} />
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <div className="flex flex-col items-start gap-1.5">
          <OrderBadge status={status} />
          <RefundBadge {...order} />
        </div>
      </TableCell>
      <TableCell className="hidden lg:table-cell">{formatDate(createdAt)}</TableCell>
      <TableCell className="pr-4">
        {side === "admin" ? <AdminOrderMenu order={order} /> : <OrderMenu order={order} side={side} />}
      </TableCell>
    </TableRow>
  );
}
