import type { Order } from "@/lib/orders";
import type { MyReview } from "@/lib/reviews";

// The answers of the endpoints in docs/api/analytics.md. The API calculates every number.
type ListingCounts = { total: number; active: number; pending: number; sold: number };
// One value per month, such as { month: "2026-12", revenue: 500 }, oldest first.
export type Trend<Name extends string> = ({ month: string } & Record<Name, number>)[];

export type BuyerOverview = {
  totalOrders: number;
  amountSpent: number;
  wishlistCount: number;
  recentOrders: Order[];
  recentReviews: MyReview[];
};

export type SellerOverview = {
  totalListings: ListingCounts;
  totalOrdersReceived: number;
  totalSalesRevenue: number;
  pendingShipments: number;
  recentOrders: Order[];
};

export type AdminOverview = {
  totalUsers: number;
  totalSellers: { total: number; pending: number; approved: number };
  totalListings: ListingCounts;
  totalOrders: number;
  totalRevenue: number;
  monthlyListingTrend: Trend<"listings">;
  monthlyOrderTrend: Trend<"orders">;
  monthlyRevenueTrend: Trend<"revenue">;
};

export type PopularCategory = { name: string; listingCount: number };
export type ApplicationStats = { pendingCount: number; approvalTrend: Trend<"approvals"> };
