import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { api } from "@/lib/api";
import type { Order } from "@/lib/orders";

// For the buyer of an order that is not paid yet.
export function CancelOrderDialog({
  order,
  ...dialog
}: {
  order: Order;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();

  async function handleConfirm() {
    try {
      await api(`/orders/${order._id}/cancel`, "POST");
      toast.success("Order cancelled.");
    } finally {
      router.refresh(); // also after a failure, because the order may have been paid at this very moment
    }
  }

  return (
    <ConfirmDialog
      {...dialog}
      title="Cancel this order?"
      text={`“${order.snapshot.title}” will no longer be reserved for you. You have not been charged.`}
      action="Yes, cancel it"
      dismiss="Keep order"
      onConfirm={handleConfirm}
    />
  );
}
