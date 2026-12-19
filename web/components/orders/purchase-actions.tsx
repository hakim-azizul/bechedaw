"use client";

import { EllipsisVerticalIcon, EyeIcon, PackageCheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import type { Order } from "@/lib/orders";

// The menu at the end of a table row, for the buyer of the order.
export function PurchaseMenu({ order }: { order: Order }) {
  const [delivering, setDelivering] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${order.snapshot.title}`}>
            <EllipsisVerticalIcon aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/user/orders/${order._id}`}>
              <EyeIcon aria-hidden />
              View details
            </Link>
          </DropdownMenuItem>
          {order.status === "shipped" && (
            <DropdownMenuItem onSelect={() => setDelivering(true)}>
              <PackageCheckIcon aria-hidden />
              Mark as Delivered
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <DeliveredDialog order={order} open={delivering} onOpenChange={setDelivering} />
    </>
  );
}

// The same action as a button, for the order's own page.
export function DeliveredButton({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PackageCheckIcon aria-hidden />
        Mark as Delivered
      </Button>
      <DeliveredDialog order={order} open={open} onOpenChange={setOpen} />
    </>
  );
}

function DeliveredDialog({
  order: { _id, snapshot },
  ...dialog
}: {
  order: Order;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();

  async function handleConfirm() {
    await api(`/orders/${_id}/mark-delivered`, "POST");
    toast.success("Order marked as delivered.");
    router.refresh();
  }

  return (
    <ConfirmDialog
      {...dialog}
      title="Did you receive this item?"
      text={`Only confirm when you have “${snapshot.title}” in your hands. This cannot be undone, and you can no longer ask for a refund.`}
      action="Mark as Delivered"
      variant="default"
      onConfirm={handleConfirm}
    />
  );
}
