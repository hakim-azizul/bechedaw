"use client";

import { CircleXIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MessagePage } from "@/components/layout/message-page";
import { CancelOrderDialog } from "@/components/orders/cancel-order-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCheckout } from "@/hooks/use-checkout";
import type { Order } from "@/lib/orders";

// `seconds` comes from the server, so a wrong clock on the buyer's device does not matter.
export function CancelledPayment({ order, seconds }: { order: Order; seconds: number }) {
  const router = useRouter();
  const { pending, pay } = useCheckout();
  const [left, setLeft] = useState(seconds);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(rest);
      if (rest > 0) return;
      clearInterval(timer);
      router.refresh(); // the page then says that the reservation is over
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds, router]);

  const { listingId, shippingAddress, buyerContact, snapshot } = order;

  return (
    <MessagePage
      icon={<CircleXIcon aria-hidden />}
      title="Payment cancelled"
      homeVariant="outline"
      text={
        <>
          You have not been charged. &quot;{snapshot.title}&quot; is still reserved for you for{" "}
          <span role="timer" className="font-semibold text-foreground tabular-nums">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>{" "}
          minutes.
        </>
      }
    >
      <Button
        disabled={pending || left === 0}
        onClick={() => pay({ listingId, shippingAddress, buyerContact })}
      >
        {pending && <Spinner />}
        {pending ? "Redirecting to secure checkout..." : "Try again"}
      </Button>
      <Button variant="outline" disabled={pending} onClick={() => setIsCancelling(true)}>
        Cancel order
      </Button>
      <CancelOrderDialog order={order} open={isCancelling} onOpenChange={setIsCancelling} />
    </MessagePage>
  );
}
