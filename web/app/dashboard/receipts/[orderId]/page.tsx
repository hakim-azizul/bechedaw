import { ReceiptTextIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessagePage } from "@/components/layout/message-page";
import { Logo } from "@/components/layout/logo";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, formatPrice } from "@/lib/format";
import { getReceipt } from "@/lib/orders";
import { guardDashboard } from "@/lib/session";
import { PrintButton } from "./print-button";

// The browser suggests the title as the name of the PDF file.
export async function generateMetadata({ params }: PageProps<"/dashboard/receipts/[orderId]">): Promise<Metadata> {
  return { title: `Receipt ${(await params).orderId}` };
}

// For the buyer and for admins. The API decides who may see it and whether the order is paid.
export default async function ReceiptPage({ params }: PageProps<"/dashboard/receipts/[orderId]">) {
  const { orderId } = await params;
  await guardDashboard(`/dashboard/receipts/${orderId}`);
  const receipt = await getReceipt(orderId);
  if (!receipt) notFound();
  if (receipt === "not-paid") {
    return (
      <MessagePage
        icon={<ReceiptTextIcon aria-hidden />}
        title="No receipt"
        text="Only paid orders have a receipt. This order is not paid, or it was refunded."
      />
    );
  }

  const rows = {
    Item: receipt.title,
    "Sold by": receipt.sellerName,
    "Paid by": `${receipt.buyerContact.name}, ${receipt.buyerContact.phone}`,
    "Deliver to": receipt.shippingAddress,
    Paid: formatDateTime(receipt.paidAt),
    Method: "Card (Stripe)",
    "Order ID": receipt.orderId,
    "Transaction ID": receipt.transactionId,
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="flex justify-end print:hidden">
        <PrintButton />
      </div>
      <Card className="print:shadow-none print:ring-0">
        <CardContent className="space-y-6">
          <Logo />
          <h1 className="text-2xl">Payment receipt</h1>
          <dl className="divide-y border-y">
            {Object.entries(rows).map(([label, value]) => (
              <div key={label} className="grid gap-x-4 py-3 sm:grid-cols-[9rem_1fr] print:grid-cols-[9rem_1fr]">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="min-w-0 whitespace-pre-line wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="flex justify-between gap-4 text-xl font-semibold">
            <span>Total</span>
            <span>{formatPrice(receipt.amount)}</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
