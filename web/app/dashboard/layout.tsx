import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getSession } from "@/lib/session";

// Only draws the sidebar of the user's role. The pages decide who may open them (guardDashboard).
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await getSession();
  return session ? <DashboardShell session={session}>{children}</DashboardShell> : children;
}
