"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BellIcon } from "lucide-react";
import { MessagePage } from "@/components/layout/message-page";
import { Spinner } from "@/components/ui/spinner";

// Asks for the order again every 3 seconds, up to 30 seconds. The page replaces this as soon as the
// order is no longer pending.
export function VerifyingPayment() {
  const router = useRouter();
  const [tries, setTries] = useState(0);
  const isWaiting = tries < 10;

  useEffect(() => {
    if (!isWaiting) return;
    const timer = setTimeout(() => {
      router.refresh();
      setTries(tries + 1);
    }, 3000);
    return () => clearTimeout(timer);
  }, [isWaiting, tries, router]);

  return isWaiting ? (
    <MessagePage icon={<Spinner />} title="Verifying payment..." text="This takes a few seconds. Please keep this page open." />
  ) : (
    <MessagePage
      icon={<BellIcon aria-hidden />}
      title="Not confirmed yet"
      text="We will notify you when your payment is confirmed. You can close this page."
    />
  );
}
