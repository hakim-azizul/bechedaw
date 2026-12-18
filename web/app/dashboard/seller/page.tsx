import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { SellerApplication } from "@/components/seller/seller-application";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Seller dashboard" };

export default async function SellerPage() {
  const { user, sellerStatus } = await guardDashboard("/dashboard/seller");

  if (sellerStatus !== "approved") {
    return (
      <>
        <PageTitle title={sellerStatus === "rejected" ? "Application rejected" : "Waiting for approval"} />
        <SellerApplication />
      </>
    );
  }
  return <PageTitle title={`Welcome, ${user.name}`} text="Your overview will appear here soon." />;
}
