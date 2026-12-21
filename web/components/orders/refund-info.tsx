import { RefundBadge } from "@/components/orders/order-badges";
import { formatDateTime } from "@/lib/format";
import type { Order } from "@/lib/orders";

// The refund request of an order: why the buyer asked, and what the admin answered.
export function RefundInfo({ order }: { order: Order }) {
  const { refundRequest } = order;
  if (!refundRequest) return null;

  return (
    <div className="space-y-2 wrap-anywhere">
      <RefundBadge {...order} />
      <p className="whitespace-pre-line">{refundRequest.reason}</p>
      <p className="text-sm text-muted-foreground">Requested {formatDateTime(refundRequest.requestedAt)}</p>
      {refundRequest.adminNote && <p className="whitespace-pre-line">Admin: {refundRequest.adminNote}</p>}
      {refundRequest.refundError && <p className="text-destructive">Refund failed: {refundRequest.refundError}</p>}
    </div>
  );
}
