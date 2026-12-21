import { CreditCardIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import type { Side } from "@/components/orders/order-actions";
import { PaymentBadge } from "@/components/orders/order-badges";
import { SaleLink } from "@/components/orders/sale-link";
import { Pages } from "@/components/pages";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatPrice } from "@/lib/format";
import { filtersUrl } from "@/lib/listings";
import type { Payment } from "@/lib/orders";
import { apiGetPage } from "@/lib/server-api";

// Every attempt to pay for what the logged-in user bought or sold, newest first unless `sort` says otherwise.
export async function PaymentList({
  side,
  path,
  filters,
}: {
  side: Side;
  path: string;
  filters: { sort?: string; page?: string };
}) {
  const scope = side === "buyer" ? "mine" : "sales";
  const { data, meta } = await apiGetPage<Payment>(filtersUrl("/payments/history", { scope, ...filters }));

  if (!data.length) {
    return <EmptyState icon={CreditCardIcon} text={`No payments ${Number(filters.page) > 1 ? "found here." : "yet"}`} />;
  }

  return (
    <>
      <PaymentTable payments={data} side={side} />
      <Pages {...meta} url={(number) => filtersUrl(path, { tab: "payments", ...filters, page: String(number) })} />
    </>
  );
}

// Transactions shows the same table, with the order id and both the buyer and the seller.
export function PaymentTable({ payments, side }: { payments: Payment[]; side: Side | "admin" }) {
  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Transaction</TableHead>
            {side === "admin" && <TableHead className="hidden lg:table-cell">Buyer and seller</TableHead>}
            <TableHead className="hidden lg:table-cell">Amount</TableHead>
            <TableHead className="hidden lg:table-cell">Method</TableHead>
            <TableHead className="pr-4 lg:pr-2">Status</TableHead>
            <TableHead className="hidden pr-4 lg:table-cell">Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map(({ _id, orderId, transactionId, title, amount, status, createdAt, buyer, seller }) => (
            <TableRow key={_id}>
              <TableCell className="space-y-0.5 pl-4 whitespace-normal">
                {side === "buyer" ? (
                  <Link
                    href={`/dashboard/user/orders/${orderId}`}
                    className="font-medium wrap-anywhere underline-offset-4 hover:underline"
                  >
                    {title}
                  </Link>
                ) : (
                  <SaleLink orderId={orderId} title={title} isAdmin={side === "admin"} />
                )}
                <p className="text-sm text-muted-foreground wrap-anywhere">ID {transactionId}</p>
                {side === "admin" && <p className="text-sm text-muted-foreground wrap-anywhere">Order {orderId}</p>}
                {/* On small screens the other columns are hidden, so their values are here. */}
                <p className="text-sm text-muted-foreground lg:hidden">
                  {formatPrice(amount)} · Stripe · {formatDateTime(createdAt)}
                </p>
                {side === "admin" && (
                  <p className="text-sm text-muted-foreground wrap-anywhere lg:hidden">
                    Buyer: {buyer.name}, Seller: {seller.name}
                  </p>
                )}
              </TableCell>
              {side === "admin" && (
                <TableCell className="hidden whitespace-normal lg:table-cell">
                  <p className="wrap-anywhere">Buyer: {buyer.name}</p>
                  <p className="wrap-anywhere text-muted-foreground">Seller: {seller.name}</p>
                </TableCell>
              )}
              <TableCell className="hidden lg:table-cell">{formatPrice(amount)}</TableCell>
              <TableCell className="hidden lg:table-cell">Stripe</TableCell>
              <TableCell className="pr-4 lg:pr-2">
                <PaymentBadge paymentStatus={status} />
              </TableCell>
              <TableCell className="hidden pr-4 lg:table-cell">{formatDateTime(createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
