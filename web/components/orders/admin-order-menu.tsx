"use client";

import { CheckIcon, EllipsisVerticalIcon, EyeIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SaleDetails } from "@/components/orders/sale-details";
import { ReasonDialog } from "@/components/reason-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Order } from "@/lib/orders";

// The menu at the end of a table row in Manage Orders. An admin decides once about a refund request.
export function AdminOrderMenu({ order }: { order: Order }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"details" | "approved" | "rejected" | null>(null);
  const { _id, amount, snapshot, refundRequest } = order;
  const closeDialog = (open: boolean) => !open && setDialog(null);

  async function decide(decision: "approved" | "rejected", adminNote: string) {
    try {
      await api(`/orders/${_id}/refund-decision`, "POST", { decision, adminNote });
      toast.success(decision === "approved" ? "Refund approved. The money is sent back." : "Refund request rejected.");
    } finally {
      router.refresh(); // also after a failure, because the request stays approved when Stripe fails (Q-61)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${snapshot.title}`}>
            <EllipsisVerticalIcon aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem onSelect={() => setDialog("details")}>
            <EyeIcon aria-hidden />
            View details
          </DropdownMenuItem>
          {refundRequest?.status === "pending" && (
            <>
              <DropdownMenuItem onSelect={() => setDialog("approved")}>
                <CheckIcon aria-hidden />
                Approve refund
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => setDialog("rejected")}>
                <XIcon aria-hidden />
                Reject refund
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {dialog === "details" && <SaleDetails isAdmin order={order} onClose={() => setDialog(null)} />}
      {refundRequest?.status === "pending" && (
        <>
          <ReasonDialog
            open={dialog === "approved"}
            onOpenChange={closeDialog}
            title={`Refund ${formatPrice(amount)}?`}
            text={`The buyer of “${snapshot.title}” wrote: “${refundRequest.reason}” The money goes back at once, and this cannot be undone. The buyer gets to read your reason.`}
            action="Approve refund"
            onConfirm={(note) => decide("approved", note)}
          />
          <ReasonDialog
            open={dialog === "rejected"}
            onOpenChange={closeDialog}
            title="Reject this refund request?"
            text={`The buyer of “${snapshot.title}” wrote: “${refundRequest.reason}” The buyer gets to read your reason and cannot ask again.`}
            action="Reject refund"
            onConfirm={(note) => decide("rejected", note)}
          />
        </>
      )}
    </>
  );
}
