import {
  BanknoteIcon,
  BanknoteXIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  PackageCheckIcon,
  TruckIcon,
  Undo2Icon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Order } from "@/lib/orders";

export const orderStatuses = {
  pending: { label: "Pending", variant: "warning", icon: ClockIcon },
  confirmed: { label: "Confirmed", variant: "default", icon: CircleCheckIcon },
  shipped: { label: "Shipped", variant: "featured", icon: TruckIcon },
  delivered: { label: "Delivered", variant: "success", icon: PackageCheckIcon },
  cancelled: { label: "Cancelled", variant: "destructive", icon: CircleXIcon },
  refunded: { label: "Refunded", variant: "secondary", icon: Undo2Icon },
} as const;

export const paymentStatuses = {
  pending: { label: "Pending", variant: "warning", icon: ClockIcon }, // only a payment attempt, never an order
  unpaid: { label: "Unpaid", variant: "warning", icon: ClockIcon },
  paid: { label: "Paid", variant: "success", icon: BanknoteIcon },
  failed: { label: "Not paid", variant: "destructive", icon: BanknoteXIcon },
  refunded: { label: "Refunded", variant: "secondary", icon: Undo2Icon },
} as const;

export function OrderBadge({ status }: Pick<Order, "status">) {
  return <StatusBadge {...orderStatuses[status]} />;
}

const refundStatuses = {
  pending: { label: "Refund requested", variant: "warning", icon: Undo2Icon },
  approved: { label: "Refund approved", variant: "success", icon: Undo2Icon },
  rejected: { label: "Refund rejected", variant: "destructive", icon: Undo2Icon },
} as const;

export function PaymentBadge({ paymentStatus }: { paymentStatus: keyof typeof paymentStatuses }) {
  return <StatusBadge {...paymentStatuses[paymentStatus]} />;
}

// Shows nothing without a request, and nothing after the refund, because the order then says "Refunded".
export function RefundBadge({ status, refundRequest }: Order) {
  if (!refundRequest || status === "refunded") return null;
  return <StatusBadge {...refundStatuses[refundRequest.status]} />;
}

type Look =
  | (typeof orderStatuses)[keyof typeof orderStatuses]
  | (typeof paymentStatuses)[keyof typeof paymentStatuses]
  | (typeof refundStatuses)[keyof typeof refundStatuses];

function StatusBadge({ label, variant, icon: Icon }: Look) {
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}
