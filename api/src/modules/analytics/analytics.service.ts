import type { Collection, Document, Filter } from "mongodb";
import { listings, type Listing } from "../listings/listings.model.js";
import { orders, type Order } from "../orders/orders.model.js";
import { listPurchases, listSales, startOfDay } from "../orders/orders.service.js";
import { listMyReviews } from "../reviews/reviews.service.js";
import { applications } from "../seller-applications/seller-applications.model.js";
import { users, type User } from "../users/users.model.js";
import { countWishlist } from "../wishlist/wishlist.service.js";

// The pipelines are explained in docs/database/aggregation-pipelines.md.

const paid = { paymentStatus: "paid" } as const; // neither unpaid nor refunded (BR-ORDER-15)
const recent = { sort: "newest", page: 1, limit: 5 } as const; // Q-23

// Inside $group: counts the documents whose field has this value.
const countIf = (field: string, value: string) => ({ $sum: { $cond: [{ $eq: [`$${field}`, value] }, 1, 0] } });

export async function getBuyerOverview(buyer: User) {
  const [[totals], wishlistCount, recentOrders, recentReviews] = await Promise.all([
    orders
      .aggregate<{ totalOrders: number; amountSpent: number }>([
        { $match: { buyerId: buyer._id } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            amountSpent: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$amount", 0] } },
          },
        },
        { $project: { _id: 0 } },
      ])
      .toArray(),
    countWishlist(buyer.wishlist),
    listPurchases(buyer, recent),
    listMyReviews(buyer, recent),
  ]);
  return {
    ...(totals ?? { totalOrders: 0, amountSpent: 0 }),
    wishlistCount,
    recentOrders: recentOrders.data,
    recentReviews: recentReviews.data,
  };
}

export async function getSellerOverview(seller: User) {
  const [totalListings, sales, recentOrders] = await Promise.all([
    countListings({ sellerId: seller._id }),
    sumOrders({ sellerId: seller._id }),
    listSales(seller, recent),
  ]);
  return {
    totalListings,
    totalOrdersReceived: sales.count,
    totalSalesRevenue: sales.revenue,
    pendingShipments: sales.pendingShipments,
    recentOrders: recentOrders.data,
  };
}

export function getSellerRevenueTrend(seller: User, months: number) {
  return monthlyTrend(orders, "revenue", "$amount", { match: { ...paid, sellerId: seller._id }, months });
}

export async function getAdminOverview() {
  const [[accounts], totalListings, sales, monthlyListingTrend, monthlyOrderTrend, monthlyRevenueTrend] =
    await Promise.all([
      users
        .aggregate<{ totalUsers: number; totalSellers: { total: number; pending: number; approved: number } }>([
          {
            $group: {
              _id: null,
              totalUsers: { $sum: 1 },
              pending: countIf("sellerStatus", "pending"),
              approved: countIf("sellerStatus", "approved"),
            },
          },
          {
            $project: {
              _id: 0,
              totalUsers: 1,
              totalSellers: { total: { $add: ["$pending", "$approved"] }, pending: "$pending", approved: "$approved" },
            },
          },
        ])
        .toArray(),
      countListings({}),
      sumOrders({}),
      monthlyTrend(listings, "listings", 1),
      monthlyTrend(orders, "orders", 1, { match: paid }),
      monthlyTrend(orders, "revenue", "$amount", { match: paid }),
    ]);
  return {
    ...accounts!, // never empty: the admin who asks has an account
    totalListings,
    totalOrders: sales.count,
    totalRevenue: sales.revenue,
    monthlyListingTrend,
    monthlyOrderTrend,
    monthlyRevenueTrend,
  };
}

export function getPopularCategories() {
  return listings
    .aggregate<{ name: string; listingCount: number }>([
      { $match: { status: "approved", sellerIsBanned: false, deletedAt: null } },
      { $group: { _id: "$categoryId", listingCount: { $sum: 1 } } },
      { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
      { $project: { _id: 0, name: { $first: "$category.name" }, listingCount: 1 } },
      { $sort: { listingCount: -1, name: 1 } },
    ])
    .toArray();
}

export async function getApplicationStats() {
  const [byStatus, approvalTrend] = await Promise.all([
    applications
      .aggregate<{ status: string; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $project: { _id: 0, status: "$_id", count: 1 } },
        { $sort: { count: -1, status: 1 } },
      ])
      .toArray(),
    monthlyTrend(applications, "approvals", 1, { match: { status: "approved" }, dateField: "reviewedAt" }),
  ]);
  const pendingCount = byStatus.find(({ status }) => status === "pending")?.count ?? 0;
  return { pendingCount, byStatus, approvalTrend };
}

// "Active" is the reporting name of approved (Q-04). The total also contains rejected listings.
async function countListings(match: Filter<Listing>) {
  const [counts] = await listings
    .aggregate<{ total: number; active: number; pending: number; sold: number }>([
      { $match: { ...match, deletedAt: null } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: countIf("status", "approved"),
          pending: countIf("status", "pending"),
          sold: countIf("status", "sold"),
        },
      },
      { $project: { _id: 0 } },
    ])
    .toArray();
  return counts ?? { total: 0, active: 0, pending: 0, sold: 0 };
}

async function sumOrders(match: Filter<Order>) {
  const [sums] = await orders
    .aggregate<{ count: number; revenue: number; pendingShipments: number }>([
      { $match: { ...match, ...paid } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          revenue: { $sum: "$amount" },
          pendingShipments: countIf("status", "confirmed"),
        },
      },
    ])
    .toArray();
  return sums ?? { count: 0, revenue: 0, pendingShipments: 0 };
}

// One number per calendar month in Bangladesh time, oldest first, ending with the current month. `sum`
// is 1 to count documents, or "$amount" to add up money. A month without data gets 0.
async function monthlyTrend<T extends Document>(
  collection: Collection<T>,
  name: string,
  sum: 1 | "$amount",
  { match = {}, dateField = "createdAt", months = 12 }: { match?: Document; dateField?: string; months?: number } = {},
) {
  const now = new Date(Date.now() + 6 * 60 * 60_000); // its UTC fields now show Bangladesh time
  const names = Array.from({ length: months }, (_, i) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - months + 1 + i)).toISOString().slice(0, 7),
  );
  const rows = await collection
    .aggregate<{ month: string; value: number }>([
      { $match: { ...match, [dateField]: { $gte: startOfDay(`${names[0]}-01`) } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: `$${dateField}`, timezone: "+06:00" } },
          value: { $sum: sum },
        },
      },
      { $project: { _id: 0, month: "$_id", value: 1 } },
      { $sort: { month: 1 } },
    ])
    .toArray();
  const values = new Map(rows.map(({ month, value }) => [month, value]));
  return names.map((month) => ({ month, [name]: values.get(month) ?? 0 }));
}
