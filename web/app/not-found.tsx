import { SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell>
      <MessagePage
        icon={<SearchXIcon aria-hidden />}
        title="Page not found"
        text="This page does not exist, or it has been moved or removed."
      />
    </SiteShell>
  );
}
