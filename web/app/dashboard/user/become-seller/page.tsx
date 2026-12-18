import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { SellerApplication } from "@/components/seller/seller-application";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Become a Seller" };

export default async function BecomeSellerPage() {
  await guardDashboard("/dashboard/user/become-seller");

  return (
    <>
      <PageTitle title="Become a Seller" text="Our team checks every seller before they can list anything." />
      <SellerApplication />
    </>
  );
}
