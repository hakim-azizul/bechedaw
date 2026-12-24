import { BanknoteIcon, ClipboardListIcon, FileClockIcon, StoreIcon, TagIcon, UsersIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryChart, ChartGrid, ListingStatusChart, TrendChart } from "@/components/dashboard/charts";
import { OverviewSkeleton, StatCard, StatGrid } from "@/components/dashboard/overview";
import { PageTitle } from "@/components/dashboard/page-title";
import type { AdminOverview, ApplicationStats, PopularCategory } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { apiGet } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Overview" };

const PATH = "/dashboard/admin";

export default async function OverviewPage() {
  const { user } = await guardDashboard(PATH);

  return (
    <>
      <PageTitle title={`Welcome, ${user.name}`} text="Users, listings, orders and revenue across the site." />
      <Suspense fallback={<OverviewSkeleton cards={6} charts={6} />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const [overview, categories, applications] = await Promise.all([
    apiGet<AdminOverview>("/analytics/admin/overview"),
    apiGet<PopularCategory[]>("/analytics/admin/categories"),
    apiGet<ApplicationStats>("/analytics/admin/applications"),
  ]);
  const { totalUsers, totalSellers, totalListings, totalOrders, totalRevenue } = overview;

  return (
    <>
      <StatGrid>
        <StatCard
          label="Total users"
          value={totalUsers}
          note="Sellers and admins included"
          icon={UsersIcon}
          href={`${PATH}/users`}
        />
        <StatCard
          label="Total sellers"
          value={totalSellers.total}
          note={`${totalSellers.approved} approved · ${totalSellers.pending} pending`}
          icon={StoreIcon}
          href={`${PATH}/sellers`}
        />
        <StatCard
          label="Total listings"
          value={totalListings.total}
          note={`${totalListings.active} active · ${totalListings.pending} pending · ${totalListings.sold} sold`}
          icon={TagIcon}
          href={`${PATH}/listings`}
        />
        <StatCard
          label="Total orders"
          value={totalOrders}
          note="Paid orders, refunds not counted"
          icon={ClipboardListIcon}
          href={`${PATH}/orders?paymentStatus=paid`}
        />
        <StatCard
          label="Total revenue"
          value={totalRevenue}
          isPrice
          note="Refunds not counted"
          icon={BanknoteIcon}
          href={`${PATH}/transactions`}
        />
        <StatCard
          label="Pending seller applications"
          value={applications.pendingCount}
          icon={FileClockIcon}
          href={`${PATH}/sellers?tab=applications&status=pending`}
        />
      </StatGrid>
      <ChartGrid>
        <TrendChart
          title="Monthly listings"
          text="Listings created per month, last 12 months."
          empty="No new listings in the last 12 months"
          trend={overview.monthlyListingTrend}
          name="listings"
        />
        <TrendChart
          title="Monthly orders"
          text="Paid orders per month, last 12 months."
          empty="No paid orders in the last 12 months"
          trend={overview.monthlyOrderTrend}
          name="orders"
        />
        <TrendChart
          title="Monthly revenue"
          text="BDT per month, last 12 months."
          empty="No revenue in the last 12 months"
          trend={overview.monthlyRevenueTrend}
          name="revenue"
          format={formatPrice}
        />
        <ListingStatusChart {...totalListings} />
        <CategoryChart categories={categories} />
        <TrendChart
          bars
          title="Application approvals"
          text="Approved seller applications per month, last 12 months."
          empty="No approvals in the last 12 months"
          trend={applications.approvalTrend}
          name="approvals"
        />
      </ChartGrid>
    </>
  );
}
