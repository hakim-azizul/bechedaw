// Checks the refund request filter, the transactions, the retry of failed refunds and the removal of
// reviews (TASK-C-31, Q-113) against the local API, with Stripe in test mode.
// Start the API with "npm run dev", then run this in api/:
//   node --env-file=.env tests/admin-moderation.mjs
// It makes its own accounts and orders in the development database and removes them at the end.
import { MongoClient, ObjectId } from "mongodb";
import Stripe from "stripe";

const { API_URL, CLIENT_ORIGIN, MONGODB_DB, MONGODB_URI, STRIPE_SECRET_KEY } = process.env;
if (MONGODB_DB !== "bechedaw-dev" || new URL(API_URL).hostname !== "localhost") {
  throw new Error("Only run this against the local API and the development database.");
}
if (!STRIPE_SECRET_KEY.startsWith("sk_test_")) throw new Error("Only run this with a Stripe test key.");

const stripe = new Stripe(STRIPE_SECRET_KEY);
const client = await new MongoClient(MONGODB_URI).connect();
const db = client.db(MONGODB_DB);
const [users, orders, payments, reviews] = ["users", "orders", "payments", "reviews"].map((name) => db.collection(name));

const run = Date.now();
const DAY = "2001-02-03"; // a day without other payments, so the revenue is exact
const createdAt = new Date(`${DAY}T12:00:00+06:00`);
const userIds = [];
const orderIds = [];
let passed = 0;
let failed = 0;

function check(name, isOk, answer) {
  if (isOk) passed++;
  else failed++;
  console.log(isOk ? "ok  " : "FAIL", name, isOk ? "" : JSON.stringify(answer));
}

async function call(method, path, user, body) {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      Origin: CLIENT_ORIGIN,
      ...(user?.token && { Authorization: `Bearer ${user.token}` }),
      ...(user?.cookie && { Cookie: user.cookie }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
  const cookie = res.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  return { status: res.status, ...(await res.json()), cookie };
}

async function register(name, changes) {
  const account = { name, email: `test-${name}-${run}@example.com`, password: "Testpass1", intent: "buy" };
  const res = await call("POST", "/api/auth/register", null, account);
  if (res.status !== 201) throw new Error(`Registering failed: ${JSON.stringify(res)}`);
  const _id = new ObjectId(res.data.userId);
  userIds.push(_id);
  if (changes) await users.updateOne({ _id }, { $set: changes });
  const { token } = await call("GET", "/api/auth/token", { cookie: res.cookie });
  return { _id, token };
}

// Adds a paid order with its payment. A refundError puts the payment on the needs-attention list.
async function addOrder(title, buyer, seller, { status = "confirmed", request, refundError = null, intent = null } = {}) {
  const [_id, paymentId] = [new ObjectId(), new ObjectId()];
  orderIds.push(_id);
  await orders.insertOne({
    _id, buyerId: buyer._id, sellerId: seller._id, listingId: new ObjectId(), amount: 500, currency: "BDT", status,
    paymentStatus: "paid", shippingAddress: "Dhaka", buyerContact: { name: "Test", phone: "01700000000" },
    snapshot: { title, price: 500, image: "https://res.cloudinary.com/demo/image/upload/sample.jpg", sellerName: "seller" },
    timeline: [], expiresAt: createdAt, deliveredBy: null, deliveredAt: null, createdAt, updatedAt: createdAt,
    ...(request && {
      refundRequest: {
        status: request, reason: "Broken", requestedAt: createdAt, decidedAt: null, decidedBy: null, adminNote: null, refundError,
      },
    }),
  });
  await payments.insertOne({
    _id: paymentId, orderId: _id, transactionId: `cs_test_${_id}`, amount: 500, method: "stripe", status: "paid",
    gatewayResponse: { paymentIntentId: intent }, refundError, refundAttempts: 0, refundReason: null, stripeRefundId: null, createdAt,
  });
  return { _id, paymentId };
}

try {
  const [admin, buyer, seller, intent] = await Promise.all([
    register("admin", { role: "admin" }),
    register("buyer"),
    register("seller", { role: "seller", sellerStatus: "approved" }),
    stripe.paymentIntents.create({
      amount: 500, currency: "usd", confirm: true, payment_method: "pm_card_visa",
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
    }),
  ]);
  const [requested, plain, refundable, stuck, delivered] = await Promise.all([
    addOrder("Requested", buyer, seller, { request: "pending" }),
    addOrder("Plain", buyer, seller),
    addOrder("Refundable", buyer, seller, { request: "approved", refundError: "Test error", intent: intent.id }),
    addOrder("Stuck", buyer, seller, { request: "approved", refundError: "Test error", intent: "pi_does_not_exist" }),
    addOrder("Delivered", buyer, seller, { status: "delivered" }),
  ]);
  let res;

  // Refund request filter
  const search = (query) => call("GET", `/api/orders?buyerId=${buyer._id}${query}`, admin);
  res = await search("&refundStatus=pending");
  check("only open refund requests", res.meta.total === 1 && res.data[0]._id === String(requested._id), res);
  check("works with other filters", (await search("&refundStatus=pending&status=delivered")).meta.total === 0);
  check("without the filter every order is there", (await search("")).meta.total === 5);
  check("other values get 422", (await search("&refundStatus=approved")).status === 422);
  res = await call("POST", `/api/orders/${requested._id}/refund-decision`, admin, { decision: "rejected", adminNote: "Test" });
  check("a decided request leaves the list", res.status === 200 && (await search("&refundStatus=pending")).meta.total === 0, res);

  // Transactions
  const transactions = (query = "") => call("GET", `/api/admin/transactions?from=${DAY}&to=${DAY}${query}`, admin);
  res = await transactions();
  check("payments and revenue of one day", res.meta.total === 5 && res.meta.revenue === 2500, res);
  check("payment has both names and the item", res.data.every((row) => row.buyer.name === "buyer" && row.seller.name === "seller" && row.title), res);

  // Failed refunds
  const attention = async () => (await call("GET", "/api/admin/refunds/needs-attention?limit=50", admin)).data;
  const isListed = async ({ paymentId }) => (await attention()).find((row) => row.paymentId === String(paymentId));
  check("failed refund is listed", (await isListed(refundable))?.source === "refund-request");
  const retry = ({ paymentId }, by = admin) => call("POST", `/api/payments/${paymentId}/refund/retry`, by);
  res = await retry(stuck);
  check("failing retry gets 409", res.status === 409 && res.error.code === "ERR_PAY_REFUND_FAILED", res);
  res = await isListed(stuck);
  check("it stays listed with the new error", res && res.refundError !== "Test error", res);
  res = await retry(refundable);
  check("retry refunds", res.status === 200 && res.data.status === "refunded", res);
  const [order, { data: refunds }] = await Promise.all([
    orders.findOne({ _id: refundable._id }),
    stripe.refunds.list({ payment_intent: intent.id }),
  ]);
  check("order is refunded, once at Stripe", order.status === "refunded" && order.paymentStatus === "refunded" && refunds.length === 1, order);
  check("it leaves the list, a second retry gets 404", !(await isListed(refundable)) && (await retry(refundable)).status === 404);
  res = await transactions("&status=refunded");
  check("revenue leaves out the refund", res.meta.total === 1 && res.meta.revenue === 2000, res);

  // Reviews
  res = await call("POST", "/api/reviews", buyer, { orderId: delivered._id, rating: 2, comment: `Bad ${run}` });
  const review = res.data.id;
  const find = async (query) => (await call("GET", `/api/reviews?q=${run}${query}`, admin)).data;
  res = await find("&rating=2");
  check("review is found", res.length === 1 && res[0].title === "Delivered" && res[0].reviewer.name === "buyer", res);
  check("rating filter", (await find("&rating=5")).length === 0);
  res = [await call("DELETE", `/api/reviews/${review}`, admin), await call("DELETE", `/api/reviews/${review}`, admin)];
  check("removing works once", res[0].status === 200 && res[1].status === 404, res);
  check("it is gone for the admin too", (await find("")).length === 0);

  // Access
  const guarded = [
    ["GET", "/api/orders?refundStatus=pending"], ["GET", "/api/admin/transactions"], ["GET", "/api/reviews"],
    ["GET", "/api/admin/refunds/needs-attention"], ["POST", `/api/payments/${plain.paymentId}/refund/retry`],
    ["DELETE", `/api/reviews/${review}`],
  ];
  for (const [method, path] of guarded) {
    const [guest, user] = await Promise.all([call(method, path), call(method, path, seller)]);
    check(`${method} ${path.split("?")[0]}: guest 401, seller 403`, guest.status === 401 && user.status === 403, [guest, user]);
  }
} finally {
  const owned = { userId: { $in: [...userIds, ...userIds.map(String)] } };
  const mine = { orderId: { $in: orderIds } };
  await Promise.all([
    payments.deleteMany(mine),
    reviews.deleteMany(mine),
    orders.deleteMany({ _id: { $in: orderIds } }),
    ...["notifications", "session", "account"].map((name) => db.collection(name).deleteMany(owned)),
    users.deleteMany({ _id: { $in: userIds } }),
  ]);
  await client.close();
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
