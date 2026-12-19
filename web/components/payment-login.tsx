import { LogInIcon, ReceiptTextIcon } from "lucide-react";
import Link from "next/link";
import { MessagePage } from "@/components/layout/message-page";
import { Button } from "@/components/ui/button";
import { loginPath } from "@/lib/redirects";
import { getSession } from "@/lib/session";

// The payment pages for anyone who is not the buyer of the order. It never repeats what the address
// says, because anybody can type "?status=confirmed" (Q-82).
export async function PaymentLogin({ title, path }: { title: string; path: string }) {
  const session = await getSession();
  return (
    <MessagePage
      icon={<ReceiptTextIcon aria-hidden />}
      title={title}
      text={
        session
          ? "This order does not belong to your account. Log in as the buyer to see it."
          : "Log in to see the status of your order."
      }
    >
      {!session && (
        <Button asChild variant="outline">
          <Link href={loginPath(path)}>
            <LogInIcon />
            Log in
          </Link>
        </Button>
      )}
    </MessagePage>
  );
}
