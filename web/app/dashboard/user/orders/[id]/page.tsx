import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageTitle } from "@/components/dashboard/page-title";
import { OrderButtons } from "@/components/orders/order-actions";
import { OrderBadge, PaymentBadge } from "@/components/orders/order-badges";
import { RefundInfo } from "@/components/orders/refund-info";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime, formatPrice } from "@/lib/format";
import { getMyOrder, type OrderDetails } from "@/lib/orders";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Order Details" };

// Approved sellers see their purchases here too, with their own sidebar (Q-77).
export default async function OrderPage({ params }: PageProps<"/dashboard/user/orders/[id]">) {
  const { id } = await params;
  await guardDashboard(`/dashboard/user/orders/${id}`);
  const order = await getMyOrder(id);
  if (!order) notFound();

  const { snapshot, amount, seller, buyerContact } = order;

  return (
    <>
      <div className="wrap-anywhere">
        <PageTitle title="Order Details" text={`ID ${order._id}`} />
      </div>
      <NextStep order={order} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-6">
          <Section title="Item">
            <div className="flex gap-4">
              <div className="relative aspect-[4/3] w-24 shrink-0 self-start overflow-hidden rounded-md bg-secondary sm:w-40">
                <Image src={snapshot.image} alt="" fill sizes="160px" className="object-cover" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="font-semibold wrap-anywhere">{snapshot.title}</p>
                <p className="text-sm wrap-anywhere text-muted-foreground">Sold by {seller.name}</p>
                {order.isListingVisible && (
                  <Button asChild variant="link" className="h-auto p-0">
                    <Link href={`/listings/${order.listingId}`}>View listing</Link>
                  </Button>
                )}
              </div>
            </div>
          </Section>
          <Section title="Summary">
            <dl className="space-y-3">
              <Row label="Order status">
                <OrderBadge status={order.status} />
              </Row>
              <Row label="Payment status">
                <PaymentBadge paymentStatus={order.paymentStatus} />
              </Row>
              <Row label="Ordered">{formatDateTime(order.createdAt)}</Row>
              <Row label="Amount">
                <span className="font-semibold">{formatPrice(amount)}</span>
              </Row>
            </dl>
          </Section>
          {order.refundRequest && (
            <Section title="Refund request">
              <RefundInfo order={order} />
            </Section>
          )}
          <Section title="Delivery">
            <address className="not-italic wrap-anywhere">
              {buyerContact.name}
              <br />
              {buyerContact.phone}
              <br />
              <span className="whitespace-pre-line">{order.shippingAddress}</span>
            </address>
          </Section>
        </div>
        <Section title="Timeline">
          <OrderTimeline timeline={order.timeline} actors={{ buyer: "You", seller: seller.name }} />
        </Section>
      </div>
    </>
  );
}

// What the buyer can do now. Nothing is left to do for a cancelled or refunded order.
function NextStep({ order }: { order: OrderDetails }) {
  const { status, refundRequest, deliveredBy } = order;
  if (status === "cancelled" || status === "refunded") return null;

  const text =
    refundRequest?.status === "pending"
      ? "You asked for a refund. An admin will decide soon."
      : refundRequest?.status === "approved"
        ? "Your refund is approved. The money is on its way."
        : {
            pending: "This order is not paid yet.",
            confirmed: "The seller will send your item soon.",
            shipped: "The item is on its way. Tell us when you have received it.",
            delivered: deliveredBy === "seller" ? "The seller marked this item as delivered." : "You have received this item.",
          }[status];

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <p>{text}</p>
        <OrderButtons order={order} side="buyer" />
      </CardContent>
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-h3">{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
