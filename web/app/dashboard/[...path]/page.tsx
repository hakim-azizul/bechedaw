import { notFound } from "next/navigation";
import { guardDashboard } from "@/lib/session";

// Any other address below /dashboard: the same access rules first, then the 404 page.
export default async function MissingDashboardPage({ params }: PageProps<"/dashboard/[...path]">) {
  await guardDashboard(`/dashboard/${(await params).path.join("/")}`);
  notFound();
}
