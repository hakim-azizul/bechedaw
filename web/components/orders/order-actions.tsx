"use client";

import { EllipsisVerticalIcon, EyeIcon, PackageCheckIcon, TruckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SaleDetails } from "@/components/orders/sale-details";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import type { Order } from "@/lib/orders";

export type Side = "buyer" | "seller";

// The next step that this side can take, or nothing (docs/domain/state-machines.md, Order).
function nextStep({ status, snapshot: { title } }: Order, side: Side) {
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

// The menu at the end of a table row. A buyer's order has its own page; a sale opens in a drawer (Q-78).
export function OrderMenu({ order, side }: { order: Order; side: Side }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isViewing, setIsViewing] = useState(false);
  const step = nextStep(order, side);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${order.snapshot.title}`}>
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
          {step && (
            <DropdownMenuItem onSelect={() => setIsConfirming(true)}>
              <step.icon aria-hidden />
              {step.label}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {isViewing && <SaleDetails order={order} onClose={() => setIsViewing(false)} />}
      <StepDialog order={order} side={side} open={isConfirming} onOpenChange={setIsConfirming} />
    </>
  );
}

// The same next step as a button. Shows nothing when there is none.
export function StepButton({ order, side }: { order: Order; side: Side }) {
  const [open, setOpen] = useState(false);
  const step = nextStep(order, side);

  return (
    <>
      {step && (
        <Button onClick={() => setOpen(true)}>
          <step.icon aria-hidden />
          {step.label}
        </Button>
      )}
      <StepDialog order={order} side={side} open={open} onOpenChange={setOpen} />
    </>
  );
}

function StepDialog({
  order,
  side,
  ...dialog
}: {
  order: Order;
  side: Side;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const step = nextStep(order, side);
  if (!step) return null;
  const { action, label, question, text, done } = step;

  async function handleConfirm() {
    await api(`/orders/${order._id}/${action}`, "POST");
    toast.success(done);
    router.refresh();
  }

  return (
    <ConfirmDialog
      {...dialog}
      title={question}
      text={text}
      action={label}
      variant="default"
      onConfirm={handleConfirm}
    />
  );
}
