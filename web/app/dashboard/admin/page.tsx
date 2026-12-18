import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const { user } = await guardDashboard("/dashboard/admin");

  return <PageTitle title={`Welcome, ${user.name}`} text="Your overview will appear here soon." />;
}
