import { CircleCheckIcon, CircleXIcon, ClockIcon, HandshakeIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Listing } from "@/lib/listings";

const statuses = {
  pending: { label: "Pending", variant: "warning", icon: ClockIcon },
  approved: { label: "Approved", variant: "success", icon: CircleCheckIcon },
  rejected: { label: "Rejected", variant: "destructive", icon: CircleXIcon },
  sold: { label: "Sold", variant: "default", icon: HandshakeIcon },
} as const;

export function StatusBadge({ status }: { status: Listing["status"] }) {
  const { label, variant, icon: Icon } = statuses[status];
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}
