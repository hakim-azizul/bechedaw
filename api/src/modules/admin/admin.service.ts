import { pageMeta, sortOrder } from "../../middleware/pagination.js";
import type { ListByStatusInput } from "../seller-applications/seller-applications.validation.js";
import { users } from "../users/users.model.js";

// Seller accounts with their number of listings, their paid sales, and their newest application.
export async function listSellers({ status, sort, page, limit }: ListByStatusInput) {
  const filter = { role: "seller" as const, ...(status && { sellerStatus: status }) };
  const [data, total] = await Promise.all([
    users
      .aggregate([
        { $match: filter },
        { $sort: sortOrder(sort) },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: "listings",
            localField: "_id",
            foreignField: "sellerId",
            as: "listings",
            pipeline: [{ $match: { deletedAt: null } }, { $count: "count" }],
          },
        },
        {
          $lookup: {
            from: "orders",
            localField: "_id",
            foreignField: "sellerId",
            as: "sales",
            pipeline: [
              { $match: { paymentStatus: "paid" } },
              { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$amount" } } },
            ],
          },
        },
        {
          $lookup: {
            from: "sellerApplications",
            localField: "_id",
            foreignField: "userId",
            as: "application",
            pipeline: [
              { $sort: { createdAt: -1 } },
              { $limit: 1 },
              { $project: { status: 1, nidOrDocument: 1 } },
            ],
          },
        },
        {
          $project: {
            name: 1,
            email: 1,
            profileImage: 1,
            businessName: 1,
            sellerStatus: 1,
            isBanned: 1,
            createdAt: 1,
            listingCount: { $ifNull: [{ $first: "$listings.count" }, 0] },
            salesCount: { $ifNull: [{ $first: "$sales.count" }, 0] },
            salesTotal: { $ifNull: [{ $first: "$sales.total" }, 0] },
            application: { $first: "$application" },
          },
        },
      ])
      .toArray(),
    users.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}
