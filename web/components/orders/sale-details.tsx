import { useEffect, useState } from "react";
import { OrderBadge, PaymentBadge } from "@/components/orders/order-badges";
import { RefundInfo } from "@/components/orders/refund-info";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Order, OrderDetails } from "@/lib/orders";

// A drawer for the seller: who bought the item, where to send it, and what has happened so far.
export function SaleDetails({ order, onClose }: { order: Order; onClose: () => void }) {
  const { _id, snapshot, amount, status, paymentStatus, buyer, buyerContact, shippingAddress } = order;
  const [timeline, setTimeline] = useState<OrderDetails["timeline"]>();
  const [error, setError] = useState("");

  // Only the timeline is loaded here; the list already has the rest.
  useEffect(() => {
    api<OrderDetails>(`/orders/${_id}`).then(
      (details) => setTimeline(details.timeline),
      (err) => setError(errorMessage(err)),
    );
  }, [_id]);

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader className="pr-12 wrap-anywhere">
          <SheetTitle>{snapshot.title}</SheetTitle>
          <SheetDescription>ID {_id}</SheetDescription>
        </SheetHeader>
        <div className="space-y-6 px-4 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-auto text-base font-semibold">{formatPrice(amount)}</span>
            <PaymentBadge paymentStatus={paymentStatus} />
            <OrderBadge status={status} />
          </div>
          {order.refundRequest && (
            <section className="space-y-2">
              <h3 className="font-semibold">Refund request</h3>
              <RefundInfo order={order} />
              {order.refundRequest.status === "pending" && (
                <p className="text-muted-foreground">Please wait for the decision of an admin before you continue.</p>
              )}
            </section>
          )}
          <section className="space-y-1">
            <h3 className="font-semibold">Send to</h3>
            <address className="not-italic wrap-anywhere">
              {buyerContact.name}
              <br />
              <a href={`tel:${buyerContact.phone.replace(/[^\d+]/g, "")}`} className="text-primary hover:underline">
                {buyerContact.phone}
              </a>
              <br />
              <span className="whitespace-pre-line">{shippingAddress}</span>
            </address>
            <p className="text-muted-foreground wrap-anywhere">Ordered by {buyer.name}</p>
          </section>
          <section className="space-y-3">
            <h3 className="font-semibold">Timeline</h3>
            {error && <p role="alert" className="text-destructive">{error}</p>}
            {!timeline && !error && <Skeleton className="h-40" />}
            {timeline && <OrderTimeline timeline={timeline} actors={{ buyer: buyer.name, seller: "You" }} />}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
