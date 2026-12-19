import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { OrderList } from "@/components/orders/order-list";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "My Sales" };

const PATH = "/dashboard/seller/sales";

export default async function MySalesPage({ searchParams }: PageProps<"/dashboard/seller/sales">) {
  await guardDashboard(PATH);

  return (
    <>
      <PageTitle title="My Sales" text="Paid orders for your listings. Send the item, then mark the order as shipped." />
      <OrderList side="seller" path={PATH} searchParams={searchParams} />
    </>
  );
}
