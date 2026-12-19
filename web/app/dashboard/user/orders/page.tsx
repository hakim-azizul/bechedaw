import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/page-title";
import { Purchases } from "@/components/orders/purchases";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "My Orders" };

const PATH = "/dashboard/user/orders";

export default async function MyOrdersPage({ searchParams }: PageProps<"/dashboard/user/orders">) {
  await guardDashboard(PATH);

  return (
    <>
      <PageTitle title="My Orders" text="Everything you have bought." />
      <Purchases path={PATH} searchParams={searchParams} />
    </>
  );
}
