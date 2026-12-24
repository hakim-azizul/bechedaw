import { CircleCheckIcon, CircleXIcon } from "lucide-react";
import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import Link from "next/link";
import { MessagePage } from "@/components/layout/message-page";
import { PaymentLogin } from "@/components/payment-login";
import { Button } from "@/components/ui/button";
import { blockedText, getMyOrder, secondsToPay } from "@/lib/orders";
import { CancelledPayment } from "./cancelled-payment";

export const metadata: Metadata = { title: "Payment cancelled", robots: noIndex };

// Where Stripe's back link leads. The item stays reserved for a short time, so the buyer can try again.
export default async function PaymentCancelPage({ searchParams }: PageProps<"/payment/cancel">) {
  const { orderId } = await searchParams;
  const order = await getMyOrder(orderId, true);
  if (!order) {
    return <PaymentLogin title="Payment cancelled" path={`/payment/cancel?orderId=${encodeURIComponent(String(orderId))}`} />;
  }

  const seconds = secondsToPay(order);
  if (seconds > 0) return <CancelledPayment order={order} seconds={seconds} />;

  const { title } = order.snapshot;
  if (order.status !== "pending" && order.status !== "cancelled") {
    return (
      <MessagePage
        icon={<CircleCheckIcon aria-hidden />}
        title="This order is already paid"
        text={`Your payment for "${title}" arrived, so there is nothing left to do.`}
      >
        <Button asChild variant="outline">
          <Link href={`/dashboard/user/orders/${order._id}`}>View order</Link>
        </Button>
      </MessagePage>
    );
  }
  return (
    <MessagePage
      icon={<CircleXIcon aria-hidden />}
      title="Payment cancelled"
      text={`"${title}" is no longer reserved for you, and you have not been charged.${order.blockedUntil ? ` ${blockedText(order.blockedUntil)}` : ""}`}
    >
      {order.isListingVisible && (
        <Button asChild variant="outline">
          <Link href={`/listings/${order.listingId}`}>Back to the listing</Link>
        </Button>
      )}
    </MessagePage>
  );
}
