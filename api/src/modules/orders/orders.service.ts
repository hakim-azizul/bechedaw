import { ObjectId, type Filter } from "mongodb";
import { inTransaction } from "../../config/mongo.js";
import { contains } from "../../db/contains.js";
import { HttpError } from "../../middleware/errors.js";
import { pageMeta, type Page } from "../../middleware/pagination.js";
import { listings } from "../listings/listings.model.js";
import { notify } from "../notifications/notifications.service.js";
import { users, type User } from "../users/users.model.js";
import { cancelStale } from "./checkout.service.js";
import { orders, type Order } from "./orders.model.js";
import type { AdminOrdersInput, OrderListInput } from "./orders.validation.js";
import { countCancel, getBlockedUntil } from "./payment-block.js";

const notFound = () => new HttpError(404, "ERR_NOT_FOUND", "This order does not exist.");

// A seller only sees orders that were really paid, so the address and phone number of someone who
// never paid stay private (BR-ORDER-15).
const salesOf = (seller: User) =>
  ({ sellerId: seller._id, paymentStatus: { $in: ["paid", "refunded"] } }) satisfies Filter<Order>;

// Which orders someone may open. Any other order is simply not found (BR-SEC-04).
const visibleTo = (user: User): Filter<Order> =>
  user.role === "admin" ? {} : { $or: [{ buyerId: user._id }, salesOf(user)] };

export function listPurchases(buyer: User, { status, ...page }: OrderListInput) {
  return findPage({ buyerId: buyer._id, ...(status && { status }) }, page);
}

export function listSales(seller: User, { status, ...page }: OrderListInput) {
  return findPage({ ...salesOf(seller), ...(status && { status }) }, page);
}

// For admins. `q` is an order id, or a part of the name or email of the buyer or seller.
export async function searchOrders({ status, paymentStatus, from, to, sellerId, buyerId, q, ...page }: AdminOrdersInput) {
  const createdAt = { ...(from && { $gte: startOfDay(from) }), ...(to && { $lt: startOfDay(to, 1) }) };
  return findPage(
    {
      ...(status && { status }),
      ...(paymentStatus && { paymentStatus }),
      ...(sellerId && { sellerId }),
      ...(buyerId && { buyerId }),
      ...((from || to) && { createdAt }),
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

// Midnight in Bangladesh, the time zone in which the website shows every date.
function startOfDay(date: string, plusDays = 0) {
  const start = new Date(`${date}T00:00:00+06:00`);
  return new Date(start.getTime() + plusDays * 24 * 60 * 60_000);
}

// One page of orders, newest first, with the names of both sides. The id of the Stripe session stays
// on the server, and the timeline is only part of the order details.
async function findPage(filter: Filter<Order>, { page, limit }: Page) {
  const person = (localField: string, as: string) => [
    { $lookup: { from: "users", localField, foreignField: "_id", as, pipeline: [{ $project: { name: 1 } }] } },
    { $set: { [as]: { $first: `$${as}` } } },
  ];
  const [data, total] = await Promise.all([
    orders
      .aggregate([
        { $match: filter },
        { $sort: { createdAt: -1, _id: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        ...person("buyerId", "buyer"),
        ...person("sellerId", "seller"),
        { $unset: ["sessionId", "isPaying", "timeline", "buyerId", "sellerId"] },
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
  // Only an admin needs the email addresses.
  const projection = { name: 1, ...(user.role === "admin" && { email: 1 }) };
  const [buyer, seller, listing] = await Promise.all([
    users.findOne({ _id: buyerId }, { projection }),
    users.findOne({ _id: sellerId }, { projection }),
    listings.findOne({
      _id: order.listingId,
      status: { $in: ["approved", "sold"] },
      sellerIsBanned: false,
      deletedAt: null,
    }),
  ]);
  return { ...details, buyer, seller, isListingVisible: !!listing };
}

// The buyer came back from Stripe's page without paying. The item stays reserved for 5 more minutes, and
// after the third time for this listing it is free at once (Q-107).
export async function leavePayment(_id: ObjectId, buyer: User) {
  const current = await orders.findOne({ _id, buyerId: buyer._id });
  if (!current) throw notFound();

  const now = new Date();
  await inTransaction(async (session) => {
    const until = { $min: ["$payUntil", new Date(now.getTime() + 5 * 60_000)] };
    // isPaying makes a reload of the cancel page count only once. $min never makes the time longer.
    const order = await orders.findOneAndUpdate(
      { _id, status: "pending", isPaying: true },
      [{ $set: { isPaying: false, payUntil: until, expiresAt: until, updatedAt: now } }],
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
