import { BanIcon } from "lucide-react";
import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/layout/logout-button";
import { MessagePage } from "@/components/layout/message-page";
import { afterLogin } from "@/lib/redirects";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Account banned", robots: noIndex };

// The reason is never shown here.
export default async function BannedPage() {
  const session = await getSession();
  if (!session) redirect("/");
  if (!session.isBanned) redirect(afterLogin(session, null));

  return (
    <MessagePage
      icon={<BanIcon aria-hidden />}
      title="Your account is banned"
      text="You cannot buy, sell or open your dashboard. If you think this is a mistake, write to support@bechedaw.com."
    >
      <LogoutButton />
    </MessagePage>
  );
}
