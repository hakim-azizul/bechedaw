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

const paymentStatuses = {
  unpaid: { label: "Unpaid", variant: "warning", icon: ClockIcon },
  paid: { label: "Paid", variant: "success", icon: BanknoteIcon },
  failed: { label: "Not paid", variant: "destructive", icon: BanknoteXIcon },
  refunded: { label: "Refunded", variant: "secondary", icon: Undo2Icon },
} as const;

export function OrderBadge({ status }: Pick<Order, "status">) {
  return <StatusBadge {...orderStatuses[status]} />;
}

export function PaymentBadge({ paymentStatus }: Pick<Order, "paymentStatus">) {
  return <StatusBadge {...paymentStatuses[paymentStatus]} />;
}

type Look = (typeof orderStatuses)[Order["status"]] | (typeof paymentStatuses)[Order["paymentStatus"]];

function StatusBadge({ label, variant, icon: Icon }: Look) {
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}
