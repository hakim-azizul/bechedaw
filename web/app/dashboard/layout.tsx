import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { noIndex } from "@/lib/seo";
import { getSession } from "@/lib/session";

// Every dashboard page, receipts included, is private: search engines do not list them.
export const metadata: Metadata = { robots: noIndex };

// Only draws the sidebar of the user's role. The pages decide who may open them (guardDashboard).
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await getSession();
  return session ? <DashboardShell session={session}>{children}</DashboardShell> : children;
}
