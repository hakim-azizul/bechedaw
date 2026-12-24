import { BanknoteIcon, PackageIcon, TagIcon, TruckIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartGrid, ListingStatusChart, TrendChart } from "@/components/dashboard/charts";
import { OverviewSection, OverviewSkeleton, StatCard, StatGrid } from "@/components/dashboard/overview";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { OrderTable } from "@/components/orders/order-list";
import { SellerApplication } from "@/components/seller/seller-application";
import type { SellerOverview, Trend } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { apiGet } from "@/lib/server-api";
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
  return (
    <>
      <PageTitle title={`Welcome, ${user.name}`} text="How your listings and sales are doing." />
      <Suspense fallback={<OverviewSkeleton cards={4} charts={2} lists={1} />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const [overview, revenueTrend] = await Promise.all([
    apiGet<SellerOverview>("/analytics/seller/overview"),
    apiGet<Trend<"revenue">>("/analytics/seller/revenue-trends"),
  ]);
  const { totalListings, totalOrdersReceived, totalSalesRevenue, pendingShipments, recentOrders } = overview;
  const { total, active, pending, sold } = totalListings;
  const listings = "/dashboard/seller/listings";
  const sales = "/dashboard/seller/sales";

  return (
    <>
      <StatGrid isPairs>
        <StatCard
          label="Total listings"
          value={total}
          note={`${active} active · ${pending} pending · ${sold} sold`}
          icon={TagIcon}
          href={listings}
        />
        <StatCard
          label="Total orders received"
          value={totalOrdersReceived}
          note="Refunds not counted"
          icon={PackageIcon}
          href={sales}
        />
        <StatCard
          label="Total sales revenue"
          value={totalSalesRevenue}
          isPrice
          note="Refunds not counted"
          icon={BanknoteIcon}
          href={`${sales}?tab=payments`}
        />
        <StatCard
          label="Pending shipments"
          value={pendingShipments}
          note="Paid and waiting for you to ship"
          icon={TruckIcon}
          href={`${sales}?status=confirmed`}
        />
      </StatGrid>
      <ChartGrid>
        <TrendChart
          title="Monthly revenue"
          text="BDT per month, last 12 months."
          empty="No sales in the last 12 months"
          trend={revenueTrend}
          name="revenue"
          format={formatPrice}
        />
        <ListingStatusChart {...totalListings} />
      </ChartGrid>
      <OverviewSection title="Recent orders" href={sales}>
        {recentOrders.length ? (
          <OrderTable orders={recentOrders} side="seller" />
        ) : (
          <EmptyState icon={TruckIcon} text="No sales yet" href={listings} action="My Listings" />
        )}
      </OverviewSection>
    </>
  );
}
