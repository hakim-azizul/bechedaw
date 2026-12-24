"use client";

import { RotateCcwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { FailedRefund } from "@/lib/orders";

export function RetryRefundButton({ refund: { paymentId, orderId, amount } }: { refund: FailedRefund }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function retry() {
    try {
      await api(`/payments/${paymentId}/refund/retry`, "POST");
      toast.success("Refund sent to the buyer.");
    } finally {
      router.refresh(); // also after a failure, because Stripe may give another reason now
    }
  }

  return (
    <>
      <Button size="sm" variant="outline" aria-label={`Retry refund of order ${orderId}`} onClick={() => setOpen(true)}>
        <RotateCcwIcon aria-hidden />
        Retry
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Refund ${formatPrice(amount)}?`}
        text="We will ask Stripe again to send the money back to the buyer. This cannot be undone."
        action="Retry refund"
        onConfirm={retry}
      />
    </>
  );
}
