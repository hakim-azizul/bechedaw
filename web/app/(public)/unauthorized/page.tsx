import { ShieldAlertIcon } from "lucide-react";
import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "Access denied", robots: noIndex };

export default function UnauthorizedPage() {
  return (
    <MessagePage
      icon={<ShieldAlertIcon aria-hidden />}
      title="You do not have access"
      text="Your account is not allowed to open this page. If you think this is wrong, log in with a different account."
    />
  );
}
