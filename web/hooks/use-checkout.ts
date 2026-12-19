import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/orders";

// Starts an order, or continues the one that already exists, and opens the Stripe payment page.
export function useCheckout() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  // The browser's back button can bring this page back exactly as it was, with a disabled button.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => event.persisted && setPending(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function pay(input: Pick<Order, "listingId" | "shippingAddress" | "buyerContact">) {
    setPending(true);
    try {
      const { checkoutUrl } = await api<{ checkoutUrl: string }>("/orders/checkout", "POST", input);
      window.location.assign(checkoutUrl); // the button stays disabled until Stripe's page appears
    } catch (err) {
      toast.error(errorMessage(err));
      setPending(false);
      router.refresh(); // someone else may have reserved the item; then the page shows that
    }
  }

  return { pending, pay };
}
