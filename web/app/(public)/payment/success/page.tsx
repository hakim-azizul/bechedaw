import { BanknoteXIcon, CircleCheckIcon, Undo2Icon } from "lucide-react";
import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import Link from "next/link";
import { MessagePage } from "@/components/layout/message-page";
import { PaymentLogin } from "@/components/payment-login";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getMyOrder } from "@/lib/orders";
import { VerifyingPayment } from "./verifying-payment";

export const metadata: Metadata = { title: "Payment result", robots: noIndex };

// Stripe's buyers land here after the API has checked the payment. Only the order itself decides what is
// shown; `status` in the address is ignored, because anybody can change it.
export default async function PaymentResultPage({ searchParams }: PageProps<"/payment/success">) {
  const { orderId } = await searchParams;
  const order = await getMyOrder(orderId);
  if (!order) {
    return <PaymentLogin title="Payment result" path={`/payment/success?orderId=${encodeURIComponent(String(orderId))}`} />;
  }
  if (order.status === "pending") return <VerifyingPayment />;

  const { title } = order.snapshot;
  const amount = formatPrice(order.amount);
  const result =
    order.status === "refunded" || (order.status === "cancelled" && order.paymentStatus === "refunded")
      ? {
          icon: <Undo2Icon aria-hidden />,
          title: "Payment refunded",
          text: `We sent ${amount} for "${title}" back to your card.`,
        }
      : order.status === "cancelled" && order.paymentStatus === "paid"
        ? {
            icon: <Undo2Icon aria-hidden />,
            title: "Your refund is on its way",
            text: `"${title}" was no longer available. We will send ${amount} back and notify you.`,
          }
        : order.status === "cancelled"
          ? {
              icon: <BanknoteXIcon aria-hidden />,
              title: "Order not paid",
              text: `Your order for "${title}" was cancelled before it was paid. You have not been charged.`,
            }
          : {
              icon: <CircleCheckIcon aria-hidden />,
              title: "Payment successful",
              text: `You paid ${amount} for "${title}". ${order.seller.name} will now get your item ready to send.`,
            };

  return (
    <MessagePage {...result}>
      <Button asChild variant="outline">
        <Link href={`/dashboard/user/orders/${order._id}`}>View order</Link>
      </Button>
    </MessagePage>
  );
}
