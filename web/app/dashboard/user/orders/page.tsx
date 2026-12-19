import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { OrderList } from "@/components/orders/order-list";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "My Orders" };

const PATH = "/dashboard/user/orders";

export default async function MyOrdersPage({ searchParams }: PageProps<"/dashboard/user/orders">) {
  await guardDashboard(PATH);

  return (
    <>
      <PageTitle title="My Orders" text="Everything you have bought." />
      <OrderList side="buyer" path={PATH} searchParams={searchParams} />
    </>
  );
}
