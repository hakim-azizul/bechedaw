"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SaleDetails } from "@/components/orders/sale-details";
import { api, errorMessage } from "@/lib/api";
import type { OrderDetails } from "@/lib/orders";

// The title of a sale. A click loads the order and opens it in the drawer (Q-78).
export function SaleLink({ orderId, title, isAdmin }: { orderId: string; title: string; isAdmin?: boolean }) {
  const [order, setOrder] = useState<OrderDetails>();

  async function handleClick() {
    try {
      setOrder(await api<OrderDetails>(`/orders/${orderId}`));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="cursor-pointer text-left font-medium wrap-anywhere underline-offset-4 hover:underline"
      >
        {title}
      </button>
      {order && <SaleDetails order={order} isAdmin={isAdmin} onClose={() => setOrder(undefined)} />}
    </>
  );
}
