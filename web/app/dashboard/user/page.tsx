import { BanknoteIcon, HeartIcon, PackageIcon, StarIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { OverviewSection, OverviewSkeleton, StatCard, StatGrid } from "@/components/dashboard/overview";
import { PageTitle } from "@/components/dashboard/page-title";
import { EmptyState } from "@/components/empty-state";
import { OrderTable } from "@/components/orders/order-list";
import { MyReviewCard } from "@/components/reviews/my-review-card";
import type { BuyerOverview } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { apiGet } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const { user } = await guardDashboard("/dashboard/user");

  return (
    <>
      <PageTitle title={`Welcome, ${user.name}`} text="Your orders, wishlist and reviews at a glance." />
      <Suspense fallback={<OverviewSkeleton cards={3} lists={2} />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const { totalOrders, amountSpent, wishlistCount, recentOrders, recentReviews } =
    await apiGet<BuyerOverview>("/analytics/user/overview");
  const orders = "/dashboard/user/orders";

  return (
    <>
      <StatGrid>
        <StatCard label="Total orders" value={totalOrders} icon={PackageIcon} href={orders} />
        <StatCard
          label="Total amount spent"
          value={formatPrice(amountSpent)}
          note="Without refunded orders"
          icon={BanknoteIcon}
          href={`${orders}?tab=payments`}
        />
        <StatCard label="Wishlist count" value={wishlistCount} icon={HeartIcon} href="/dashboard/user/wishlist" />
      </StatGrid>
      <OverviewSection title="Recent orders" href={orders}>
        {recentOrders.length ? (
          <OrderTable orders={recentOrders} side="buyer" />
        ) : (
          <EmptyState icon={PackageIcon} text="No orders yet" href="/listings" action="Browse listings" />
        )}
      </OverviewSection>
      <OverviewSection title="Recent reviews" href="/dashboard/user/reviews">
        {recentReviews.length ? (
          <ul className="space-y-4">
            {recentReviews.map((review) => (
              <li key={review._id}>
                <MyReviewCard review={review} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={StarIcon} text="No reviews yet" href={orders} action="See your orders" />
        )}
      </OverviewSection>
    </>
  );
}
