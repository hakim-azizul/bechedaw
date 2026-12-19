"use client";

import {
  CircleXIcon,
  CreditCardIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  PackageCheckIcon,
  ReceiptTextIcon,
  StarIcon,
  TruckIcon,
  Undo2Icon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { CancelOrderDialog } from "@/components/orders/cancel-order-dialog";
import { SaleDetails } from "@/components/orders/sale-details";
import { ReasonDialog } from "@/components/reason-dialog";
import { ReviewDialog } from "@/components/reviews/review-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCheckout } from "@/hooks/use-checkout";
import { api } from "@/lib/api";
import type { Order } from "@/lib/orders";

export type Side = "buyer" | "seller";

// The next step that this side can take, or nothing (docs/domain/state-machines.md, Order).
function nextStep({ status, snapshot: { title }, refundRequest }: Order, side: Side) {
  // An open refund request freezes the order (Q-53).
  if (refundRequest && refundRequest.status !== "rejected") return null;
  if (side === "seller" && status === "confirmed") {
    return {
      action: "mark-shipped",
      label: "Mark as Shipped",
      icon: TruckIcon,
      question: "Did you send this item?",
      text: `Only confirm when “${title}” is on its way to the buyer. This cannot be undone.`,
      done: "Order marked as shipped.",
    };
  }
  if (status !== "shipped") return null;
  return {
    action: "mark-delivered",
    label: "Mark as Delivered",
    icon: PackageCheckIcon,
    question: side === "buyer" ? "Did you receive this item?" : "Did the buyer receive this item?",
    text:
      side === "buyer"
        ? `Only confirm when you have “${title}” in your hands. This cannot be undone, and you can no longer ask for a refund.`
        : `Only confirm when the buyer has “${title}”. This cannot be undone. The buyer can still ask for a refund for 3 days.`,
    done: "Order marked as delivered.",
  };
}

// Once per paid order: before the delivery, or within 3 days after the seller marked it as delivered
// (Q-41). The API checks this again.
function canAskRefund({ status, paymentStatus, refundRequest, deliveredBy, deliveredAt }: Order) {
  if (paymentStatus !== "paid" || refundRequest) return false;
  if (status === "confirmed" || status === "shipped") return true;
  const days = (Date.now() - new Date(deliveredAt ?? 0).getTime()) / (24 * 60 * 60_000);
  return status === "delivered" && deliveredBy === "seller" && days < 3;
}

// Everything that this side can do with the order now, and the dialogs that ask first.
function useOrderActions(order: Order, side: Side) {
  const router = useRouter();
  const { pending, retry } = useCheckout();
  const [dialog, setDialog] = useState<"step" | "cancel" | "refund" | "review" | null>(null);
  const control = (name: typeof dialog) => ({
    open: dialog === name,
    onOpenChange: (open: boolean) => setDialog(open ? name : null),
  });

  const { _id, status, paymentStatus, snapshot, isReviewed } = order;
  const step = nextStep(order, side);
  const isPending = status === "pending";

  async function handleStep() {
    if (!step) return;
    await api(`/orders/${_id}/${step.action}`, "POST");
    toast.success(step.done);
    router.refresh();
  }

  async function handleRefund(reason: string) {
    await api(`/orders/${_id}/refund-request`, "POST", { reason });
    toast.success("Refund requested. An admin will decide.");
    router.refresh();
  }

  const actions = [
    step && { label: step.label, icon: step.icon, isMain: true, run: () => setDialog("step") },
    ...(side === "buyer"
      ? [
          isPending && { label: "Continue payment", icon: CreditCardIcon, isMain: true, run: () => retry(_id) },
          isPending && { label: "Cancel order", icon: CircleXIcon, run: () => setDialog("cancel") },
          status === "delivered" &&
            !isReviewed && { label: "Leave a Review", icon: StarIcon, isMain: true, run: () => setDialog("review") },
          paymentStatus === "paid" &&
            status !== "cancelled" && {
              label: "Download receipt",
              icon: ReceiptTextIcon,
              run: () => router.push(`/dashboard/receipts/${_id}`),
            },
          canAskRefund(order) && { label: "Request refund", icon: Undo2Icon, run: () => setDialog("refund") },
        ]
      : []),
  ].filter((action) => !!action);

  const dialogs = (
    <>
      {step && (
        <ConfirmDialog
          {...control("step")}
          title={step.question}
          text={step.text}
          action={step.label}
          variant="default"
          onConfirm={handleStep}
        />
      )}
      <CancelOrderDialog {...control("cancel")} order={order} />
      <ReviewDialog {...control("review")} order={order} />
      <ReasonDialog
        {...control("refund")}
        title="Request a refund?"
        text={`Tell us what is wrong with “${snapshot.title}”. An admin reads this and decides. You can ask only once.`}
        action="Request refund"
        onConfirm={handleRefund}
      />
    </>
  );
  return { actions, dialogs, pending };
}

// The menu at the end of a table row. A buyer's order has its own page; a sale opens in a drawer (Q-78).
export function OrderMenu({ order, side }: { order: Order; side: Side }) {
  const [isViewing, setIsViewing] = useState(false);
  const { actions, dialogs, pending } = useOrderActions(order, side);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" disabled={pending} aria-label={`Actions for ${order.snapshot.title}`}>
            <EllipsisVerticalIcon aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          {side === "buyer" ? (
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/user/orders/${order._id}`}>
                <EyeIcon aria-hidden />
                View details
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => setIsViewing(true)}>
              <EyeIcon aria-hidden />
              View details
            </DropdownMenuItem>
          )}
          {actions.map(({ label, icon: Icon, run }) => (
            <DropdownMenuItem key={label} onSelect={run}>
              <Icon aria-hidden />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {isViewing && <SaleDetails order={order} onClose={() => setIsViewing(false)} />}
      {dialogs}
    </>
  );
}

// The same actions as buttons, for the page of one order.
export function OrderButtons({ order, side }: { order: Order; side: Side }) {
  const { actions, dialogs, pending } = useOrderActions(order, side);

  return (
    <div className="flex flex-wrap gap-3">
      {actions.map(({ label, icon: Icon, run, isMain }) => (
        <Button key={label} variant={isMain ? "default" : "outline"} disabled={pending} onClick={run}>
          <Icon aria-hidden />
          {label}
        </Button>
      ))}
      {dialogs}
    </div>
  );
}
