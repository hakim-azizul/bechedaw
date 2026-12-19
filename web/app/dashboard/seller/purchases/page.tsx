import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { OrderList } from "@/components/orders/order-list";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "My Purchases" };

const PATH = "/dashboard/seller/purchases";

export default async function MyPurchasesPage({ searchParams }: PageProps<"/dashboard/seller/purchases">) {
  await guardDashboard(PATH);

  return (
    <>
      <PageTitle title="My Purchases" text="Everything you have bought from other sellers." />
      <OrderList side="buyer" path={PATH} searchParams={searchParams} />
    </>
  );
}
