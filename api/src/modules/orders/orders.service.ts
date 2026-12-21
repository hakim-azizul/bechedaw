import { ObjectId, type Filter } from "mongodb";
import { inTransaction } from "../../config/mongo.js";
import { contains } from "../../db/contains.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta, sortOrder, type Page, type SortName } from "../../middleware/pagination.js";
import { listings } from "../listings/listings.model.js";
import { notify } from "../notifications/notifications.service.js";
import { reviews } from "../reviews/reviews.model.js";
import { users, type User } from "../users/users.model.js";
import type { Actor } from "./cancel.service.js";
import { busy, cancelStale, findUnpaid } from "./checkout.service.js";
import { orders, type Order } from "./orders.model.js";
import type { AdminOrdersInput, OrderListInput } from "./orders.validation.js";
import { countCancel, getBlockedUntil } from "./payment-block.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This order does not exist.");

// A seller only sees orders that were really paid, so the address and phone number of someone who
// never paid stay private (BR-ORDER-15).
export const salesOf = (seller: User) =>
  ({ sellerId: seller._id, paymentStatus: { $in: ["paid", "refunded"] } }) satisfies Filter<Order>;

// Which orders someone may open. Any other order is simply not found (BR-SEC-04).
export const visibleTo = (user: User): Filter<Order> =>
  user.role === "admin" ? {} : { $or: [{ buyerId: user._id }, salesOf(user)] };

export function listPurchases(buyer: User, { status, ...page }: OrderListInput) {
  return findPage({ buyerId: buyer._id, ...(status && { status }) }, page);
}

export function listSales(seller: User, { status, ...page }: OrderListInput) {
  return findPage({ ...salesOf(seller), ...(status && { status }) }, page);
}

// For admins. `q` is an order id, or a part of the name or email of the buyer or seller.
export async function searchOrders(input: AdminOrdersInput) {
  const { status, paymentStatus, refundStatus, from, to, sellerId, buyerId, q, ...page } = input;
  return findPage(
    {
      ...(status && { status }),
      ...(paymentStatus && { paymentStatus }),
      ...(refundStatus && { "refundRequest.status": refundStatus }),
      ...(sellerId && { sellerId }),
      ...(buyerId && { buyerId }),
      ...createdBetween(from, to),
      ...(q && (await matches(q))),
    },
    page,
  );
}

async function matches(q: string): Promise<Filter<Order>> {
  if (/^[a-f0-9]{24}$/i.test(q)) return { _id: new ObjectId(q) };
  const found = await users
    .find({ $or: [{ name: contains(q) }, { email: contains(q) }] }, { projection: { _id: 1 } })
    .toArray();
  const ids = found.map((user) => user._id);
  return { $or: [{ buyerId: { $in: ids } }, { sellerId: { $in: ids } }] };
}

// Filter for a range of days such as 2026-12-21. Both days are included, and both are optional.
export function createdBetween(from?: string, to?: string) {
  if (!from && !to) return {};
  return { createdAt: { ...(from && { $gte: startOfDay(from) }), ...(to && { $lt: startOfDay(to, 1) }) } };
}

// Midnight in Bangladesh, the time zone in which the website shows every date.
export function startOfDay(date: string, plusDays = 0) {
  const start = new Date(`${date}T00:00:00+06:00`);
  return new Date(start.getTime() + plusDays * 24 * 60 * 60_000);
}

// Pipeline steps that add the name of the user whose id is in `localField`.
export const withPerson = (localField: string, as: string) => [
  { $lookup: { from: "users", localField, foreignField: "_id", as, pipeline: [{ $project: { name: 1 } }] } },
  { $set: { [as]: { $first: `$${as}` } } },
];

// One page of orders in the chosen order, with the names of both sides. The id of the Stripe session
// stays on the server, and the timeline is only part of the order details.
async function findPage(filter: Filter<Order>, { sort, page, limit }: Page & { sort: SortName }) {
  const [data, total] = await Promise.all([
    orders
      .aggregate([
        { $match: filter },
        { $sort: sortOrder(sort) },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        ...withPerson("buyerId", "buyer"),
        ...withPerson("sellerId", "seller"),
        { $lookup: { from: "reviews", localField: "_id", foreignField: "orderId", as: "review" } },
        { $set: { isReviewed: { $ne: ["$review", []] } } },
        { $unset: ["review", "sessionId", "isPaying", "timeline", "buyerId", "sellerId", "refundRequest.refundError"] },
      ])
      .toArray(),
    orders.countDocuments(filter),
  ]);
  return { data, meta: pageMeta({ page, limit }, total) };
}

export async function getOrder(_id: ObjectId, user: User) {
  const filter = { _id, ...visibleTo(user) };
  let order = await orders.findOne(filter);
  // An order that was not paid in time is cancelled when someone opens it (Q-39). Reading it still
  // works while Stripe cannot be reached.
  if (order?.status === "pending" && order.expiresAt < new Date()) {
    await cancelStale(order).catch((err) => console.error("Stale order not cancelled", String(_id), err));
    order = await orders.findOne(filter);
  }
  if (!order) throw notFound();

  const { sessionId: _sessionId, isPaying: _isPaying, buyerId, sellerId, ...details } = order;
  // Only an admin needs the email addresses and the reason why Stripe refused a refund.
  if (details.refundRequest && user.role !== "admin") details.refundRequest.refundError = null;
  const projection = { name: 1, ...(user.role === "admin" && { email: 1 }) };
  const [buyer, seller, listing, review] = await Promise.all([
    users.findOne({ _id: buyerId }, { projection }),
    users.findOne({ _id: sellerId }, { projection }),
    listings.findOne({
      _id: order.listingId,
      status: { $in: ["approved", "sold"] },
      sellerIsBanned: false,
      deletedAt: null,
    }),
    reviews.findOne({ orderId: _id }, { projection: { _id: 1 } }),
  ]);
  return { ...details, buyer, seller, isListingVisible: !!listing, isReviewed: !!review };
}

// The buyer came back from Stripe's page without paying. The item stays reserved for at most 5 more minutes, and
// after the third time for this listing it is free at once (Q-107).
export async function leavePayment(_id: ObjectId, buyer: User) {
  const current = await orders.findOne({ _id, buyerId: buyer._id });
  if (!current) throw notFound();

  const now = new Date();
  await inTransaction(async (session) => {
    const until = { $min: ["$expiresAt", new Date(now.getTime() + 5 * 60_000)] };
    // isPaying makes a reload of the cancel page count only once. $min never makes the time longer.
    const order = await orders.findOneAndUpdate(
      { _id, status: "pending", isPaying: true },
      [{ $set: { isPaying: false, expiresAt: until, updatedAt: now } }],
      { returnDocument: "after", session },
    );
    if (!order) return;
    await listings.updateOne(
      { _id: order.listingId, reservedBy: buyer._id },
      { $set: { reservedUntil: order.expiresAt } },
      { session },
    );
    await countCancel(buyer._id, order.listingId, session);
  });

  const blockedUntil = await getBlockedUntil(buyer._id, current.listingId);
  if (blockedUntil && current.status === "pending") {
    await cancelStale(current, "Payment cancelled 3 times").catch((err) =>
      console.error("Order of a blocked buyer not cancelled", String(_id), err),
    );
  }
  return { ...(await getOrder(_id, buyer)), blockedUntil };
}

export async function cancelMyOrder(_id: ObjectId, buyer: User) {
  const order = await findUnpaid(_id, buyer);
  const isCancelled = await cancelUnpaid(order, "Cancelled by buyer", { byRole: "buyer", byUserId: buyer._id });
  if (!isCancelled) {
    await findUnpaid(_id, buyer); // it was paid at this very moment, and this tells the buyer
    throw busy();
  }
  return { status: "cancelled" };
}

// An admin took a listing offline or banned its seller, so the unpaid orders cannot go on (Q-51). The
// buyers are told. Returns how many orders were cancelled.
export async function cancelOrdersOf(filter: { listingId: ObjectId } | { sellerId: ObjectId }, admin: User) {
  const cancelled = await cancelPending(filter, "The listing was removed", admin);
  for (const order of cancelled) {
    await notify({
      userId: order.buyerId,
      type: "order_status",
      title: "Order cancelled",
      message: `"${order.snapshot.title}" was removed from the site. You have not been charged.`,
      relatedId: order._id,
    });
  }
  return cancelled.length;
}

// The unpaid orders of a buyer who gets banned (Q-70).
export function cancelPurchasesOf(buyerId: ObjectId, admin: User) {
  return cancelPending({ buyerId }, "Cancelled by an admin", admin);
}

// Returns the orders that were cancelled. When Stripe fails, the order stays, and a payment for it would
// be refunded (BR-ORDER-07).
async function cancelPending(filter: Filter<Order>, note: string, admin: User) {
  const pending = await orders.find({ ...filter, status: "pending" }).toArray();
  const by: Actor = { byRole: "admin", byUserId: admin._id };
  const results = await Promise.all(
    pending.map((order) =>
      cancelUnpaid(order, note, by).catch((err) => {
        console.error("Order not cancelled by admin", String(order._id), err);
        return false;
      }),
    ),
  );
  return pending.filter((_order, index) => results[index]);
}

// Returns false when the order was paid, or got a new payment page, at this very moment.
async function cancelUnpaid(order: Order, note: string, by: Actor) {
  await cancelStale(order, note, by);
  const now = await orders.findOne({ _id: order._id });
  return now?.status === "cancelled" && now.paymentStatus !== "paid" && now.paymentStatus !== "refunded";
}

export function markShipped(_id: ObjectId, seller: User) {
  return advance({ _id, ...salesOf(seller) }, seller, "confirmed", "shipped");
}

// Either side may do this; deliveredBy decides whether a refund is still possible (Q-41).
export function markDelivered(_id: ObjectId, user: User) {
  return advance({ _id, ...visibleTo(user) }, user, "shipped", "delivered");
}

// Moves a paid order one step further and tells the other side.
async function advance(filter: Filter<Order>, user: User, from: "confirmed" | "shipped", to: "shipped" | "delivered") {
  const order = await orders.findOne(filter);
  if (!order) throw notFound();

  const byRole = order.sellerId.equals(user._id) ? "seller" : "buyer";
  const now = new Date();
  const delivery = to === "delivered" ? ({ deliveredBy: byRole, deliveredAt: now } as const) : {};

  await inTransaction(async (session) => {
    // Checked in the same step as the change, so a double click or a refund request at this very
    // moment cannot slip in between. An open refund request freezes the order (Q-53).
    const { matchedCount } = await orders.updateOne(
      { _id: order._id, status: from, "refundRequest.status": { $nin: ["pending", "approved"] } },
      {
        $set: { status: to, updatedAt: now, ...delivery },
        $push: { timeline: { status: to, at: now, byRole, byUserId: user._id, note: `Marked by ${byRole}` } },
      },
      { session },
    );
    if (!matchedCount) {
      const current = (await orders.findOne({ _id: order._id }, { session }))!;
      if (current.status === from) {
        throw new HttpError(409, "ERR_REFUND_PENDING", "This order has an open refund request.");
      }
      throw new HttpError(409, "ERR_INVALID_STATUS", `This order is ${current.status}, not ${from}.`);
    }
    await notify(
      {
        userId: byRole === "seller" ? order.buyerId : order.sellerId,
        type: "order_status",
        title: `Order ${to}`,
        message: `"${order.snapshot.title}" was marked as ${to} by the ${byRole}.`,
        relatedId: order._id,
      },
      session,
    );
  });
  return { status: to, ...delivery };
}
