import type { Filter, ObjectId } from "mongodb";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta, sortOrder, type Page, type SortName } from "../../middleware/pagination.js";
import { orders } from "../orders/orders.model.js";
import { createdBetween, salesOf, visibleTo, withPerson } from "../orders/orders.service.js";
import type { User } from "../users/users.model.js";
import { payments, type Payment } from "./payments.model.js";
import type { HistoryInput, TransactionsInput } from "./payments.validation.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This order does not exist.");

// Payments of the orders that someone may see: as the buyer ("mine"), as the seller ("sales"), or both.
export async function listHistory(user: User, { scope, orderId, ...page }: HistoryInput) {
  if (scope === "sales" && user.sellerStatus !== "approved") {
    throw new HttpError(403, "ERR_SELLER_NOT_APPROVED", "Only approved sellers can do this.");
  }
  if (scope === "all" && user.role !== "admin") {
    throw new HttpError(403, "ERR_ROLE_FORBIDDEN", "Your account cannot do this.");
  }
  const allowed =
    scope === "mine" ? { buyerId: user._id } : scope === "sales" ? salesOf(user) : visibleTo(user);

  const ids = await orders.distinct("_id", { ...allowed, ...(orderId && { _id: orderId }) });
  if (orderId && !ids.length) throw notFound();
  return findPage({ orderId: { $in: ids } }, page);
}

// Every payment on the site, for admins. The revenue is all the money of the chosen days that was paid
// and not refunded; the other filters do not change it.
export async function listTransactions({ status, method, from, to, ...page }: TransactionsInput) {
  const period = createdBetween(from, to);
  const [result, [paid]] = await Promise.all([
    findPage({ ...period, ...(status && { status }), ...(method && { method }) }, page),
    payments
      .aggregate<{ revenue: number }>([
        { $match: { ...period, status: "paid" } },
        { $group: { _id: null, revenue: { $sum: "$amount" } } },
      ])
      .toArray(),
  ]);
  return { ...result, meta: { ...result.meta, revenue: paid?.revenue ?? 0 } };
}

// One page of payment attempts in the chosen order, with the item and the names of both sides.
async function findPage(filter: Filter<Payment>, { sort, page, limit }: Page & { sort: SortName }) {
  const [data, total] = await Promise.all([
    payments
      .aggregate([
        { $match: filter },
        { $sort: sortOrder(sort) },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $lookup: { from: "orders", localField: "orderId", foreignField: "_id", as: "order" } },
        { $set: { order: { $first: "$order" } } },
        ...withPerson("order.buyerId", "buyer"),
        ...withPerson("order.sellerId", "seller"),
        {
          $project: {
            orderId: 1,
            transactionId: 1,
            amount: 1,
            method: 1,
            status: 1,
            createdAt: 1,
            title: "$order.snapshot.title",
            buyer: 1,
            seller: 1,
          },
        },
      ])
      .toArray(),
    payments.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}

// The proof of payment, for the buyer and for admins. Everything comes from the order itself, so it
// stays the same when the listing or a name changes later.
export async function getReceipt(_id: ObjectId, user: User) {
  const order = await orders.findOne({ _id, ...(user.role !== "admin" && { buyerId: user._id }) });
  if (!order) throw notFound();
  const payment = order.paymentStatus === "paid" && (await payments.findOne({ orderId: _id, status: "paid" }));
  if (!payment) throw new HttpError(409, "ERR_NOT_PAID", "There is no receipt, because this order is not paid.");

  return {
    orderId: _id,
    transactionId: payment.transactionId,
    method: payment.method,
    amount: payment.amount,
    currency: order.currency,
    paidAt: order.timeline.find((entry) => entry.status === "confirmed")?.at ?? payment.createdAt,
    title: order.snapshot.title,
    sellerName: order.snapshot.sellerName,
    buyerContact: order.buyerContact,
    shippingAddress: order.shippingAddress,
  };
}
