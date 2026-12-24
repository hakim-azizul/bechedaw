import { SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import { MessagePage } from "@/components/layout/message-page";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = { title: "Page not found", robots: noIndex };

export default function NotFound() {
  return (
    <SiteShell>
      <MessagePage
        icon={<SearchXIcon aria-hidden />}
        title="Page not found"
        text="We could not find this page. It may have moved, or it was removed."
      />
    </SiteShell>
  );
}
