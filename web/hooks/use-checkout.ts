import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/orders";

// Opens the Stripe payment page.
// - pay: starts an order for a listing, or continues the one that already exists
// - retry: opens a new payment page for an order that is not paid yet
export function useCheckout() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  // The browser's back button can bring this page back exactly as it was, with a disabled button.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => event.persisted && setPending(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function open(path: string, body: object) {
    setPending(true);
    try {
      const { checkoutUrl } = await api<{ checkoutUrl: string }>(path, "POST", body);
      window.location.assign(checkoutUrl); // the button stays disabled until Stripe's page appears
    } catch (err) {
      toast.error(errorMessage(err));
      setPending(false);
      router.refresh(); // the item may be reserved or the order cancelled; then the page shows that
    }
  }

  const pay = (input: Pick<Order, "listingId" | "shippingAddress" | "buyerContact">) => open("/orders/checkout", input);
  const retry = (orderId: string) => open("/payments/retry", { orderId });

  return { pending, pay, retry };
}
