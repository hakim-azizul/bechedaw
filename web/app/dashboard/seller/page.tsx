import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Seller dashboard" };

export default async function SellerPage() {
  const { user, sellerStatus } = await guardDashboard("/dashboard/seller");

  if (sellerStatus === "pending") {
    return (
      <PageTitle
        title="Waiting for approval"
        text="An admin is reviewing your seller account. Until then you can use everything a buyer can."
      />
    );
  }
  if (sellerStatus === "rejected") {
    return (
      <PageTitle
        title="Application rejected"
        text="Your seller account was not approved. You can still use everything a buyer can."
      />
    );
  }
  return <PageTitle title={`Welcome, ${user.name}`} text="Your overview will appear here soon." />;
}
