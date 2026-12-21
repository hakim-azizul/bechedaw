// Checks the dashboard statistics (TASK-S-33) against the local API.
// Start the API with "npm run dev", then run this in api/:
//   node --env-file=.env tests/analytics.mjs
// It makes its own accounts, listings and orders in the development database and removes them at the end.
// The admin numbers are compared with a manual count of the whole database, so nothing else may write to it.
import { MongoClient, ObjectId } from "mongodb";

const { API_URL, CLIENT_ORIGIN, MONGODB_DB, MONGODB_URI } = process.env;
if (MONGODB_DB !== "bechedaw-dev" || new URL(API_URL).hostname !== "localhost") {
  throw new Error("Only run this against the local API and the development database.");
}

const client = await new MongoClient(MONGODB_URI).connect();
const db = client.db(MONGODB_DB);
const [users, listings, orders, reviews, applications, categories] = [
  "users", "listings", "orders", "reviews", "sellerApplications", "categories",
].map((name) => db.collection(name));

const run = Date.now();
const userIds = [];
const listingIds = [];
const orderIds = [];
let passed = 0;
let failed = 0;

function check(name, isOk, answer) {
  if (isOk) passed++;
  else failed++;
  console.log(isOk ? "ok  " : "FAIL", name, isOk ? "" : JSON.stringify(answer));
}
const same = (name, actual, expected) =>
  check(name, JSON.stringify(actual) === JSON.stringify(expected), { actual, expected });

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

async function addListing(seller, categoryId, status, changes = {}) {
  const _id = new ObjectId();
  listingIds.push(_id);
  const createdAt = new Date();
  await listings.insertOne({
    _id, title: `Test ${run}`, description: "Test", images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
    price: 500, categoryId, condition: "used", location: "Dhaka", sellerId: seller._id, status,
    isFeatured: false, views: 0, createdAt, updatedAt: createdAt, reservedBy: null, reservedUntil: null,
    deletedAt: null, rejectionReason: null, sellerIsBanned: false, ...changes,
  });
  return _id;
}

async function addOrder(buyer, seller, amount, status, paymentStatus, createdAt = new Date()) {
  const _id = new ObjectId();
  orderIds.push(_id);
  await orders.insertOne({
    _id, buyerId: buyer._id, sellerId: seller._id, listingId: new ObjectId(), amount, currency: "BDT", status,
    paymentStatus, shippingAddress: "Dhaka", buyerContact: { name: "Test", phone: "01700000000" },
    snapshot: { title: `Item ${amount}`, price: amount, image: "https://res.cloudinary.com/demo/image/upload/sample.jpg", sellerName: "seller" },
    timeline: [], expiresAt: createdAt, deliveredBy: null, deliveredAt: null, createdAt, updatedAt: createdAt,
  });
  return _id;
}

// The month of a date in Bangladesh, such as "2026-12".
const monthOf = (date) => new Date(date.getTime() + 6 * 3_600_000).toISOString().slice(0, 7);
// Midnight in Bangladesh on the first day of a month, counted back from the current one.
function monthStart(back) {
  const [year, month] = monthOf(new Date()).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - back) - 6 * 3_600_000);
}
const months = Array.from({ length: 12 }, (_, i) => monthOf(monthStart(11 - i)));
const sum = (rows) => rows.reduce((total, { amount }) => total + amount, 0);
const trend = (rows, name, value = (found) => found.length, dateField = "createdAt") =>
  months.map((month) => ({ month, [name]: value(rows.filter((row) => row[dateField] && monthOf(row[dateField]) === month)) }));

try {
  const category = await categories.findOne();
  if (!category) throw new Error('Run "npm run seed:categories" first.');
  const [admin, buyer, seller, pendingSeller] = await Promise.all([
    register("admin", { role: "admin" }),
    register("buyer"),
    register("seller", { role: "seller", sellerStatus: "approved" }),
    register("pending", { role: "seller", sellerStatus: "pending" }),
  ]);
  const get = async (path, user) => (await call("GET", `/api/analytics${path}`, user)).data;
  let res;

  // Access
  const adminPaths = ["/admin/overview", "/admin/categories", "/admin/applications"];
  const sellerPaths = ["/seller/overview", "/seller/revenue-trends"];
  const denied = [
    ...adminPaths.flatMap((path) => [[path, undefined, 401], [path, buyer, 403], [path, seller, 403]]),
    ...sellerPaths.flatMap((path) => [[path, undefined, 401], [path, buyer, 403], [path, pendingSeller, 403], [path, admin, 403]]),
    ["/user/overview", undefined, 401], ["/user/overview", admin, 403], ["/user/overview", pendingSeller, 200],
  ];
  const statuses = await Promise.all(denied.map(async ([path, user]) => (await call("GET", `/api/analytics${path}`, user)).status));
  same("access per role", statuses, denied.map(([, , status]) => status));

  // Without data
  same("empty buyer", await get("/user/overview", buyer), {
    totalOrders: 0, amountSpent: 0, wishlistCount: 0, recentOrders: [], recentReviews: [],
  });
  same("empty seller", await get("/seller/overview", seller), {
    totalListings: { total: 0, active: 0, pending: 0, sold: 0 },
    totalOrdersReceived: 0, totalSalesRevenue: 0, pendingShipments: 0, recentOrders: [],
  });
  same("empty trend has 12 months", await get("/seller/revenue-trends", seller), trend([], "revenue", sum));

  // Data: every listing status, every kind of order, and the edges of the 12 months.
  const [active] = await Promise.all([
    addListing(seller, category._id, "approved"), addListing(seller, category._id, "approved"),
    addListing(seller, category._id, "pending"), addListing(seller, category._id, "sold"),
    addListing(seller, category._id, "rejected"), addListing(seller, category._id, "approved", { deletedAt: new Date() }),
    addListing(pendingSeller, category._id, "approved", { sellerIsBanned: true }),
  ]);
  await users.updateOne({ _id: buyer._id }, { $set: { wishlist: [active] } });
  const now = Date.now();
  const [reviewed] = [
    await addOrder(buyer, seller, 100, "delivered", "paid", new Date(now - 1000)),
    await addOrder(buyer, seller, 200, "confirmed", "paid", new Date(now - 2000)),
    await addOrder(buyer, seller, 300, "shipped", "paid", new Date(now - 3000)),
    await addOrder(buyer, seller, 400, "pending", "unpaid", new Date(now - 4000)),
    await addOrder(buyer, seller, 500, "cancelled", "failed", new Date(now - 5000)),
    await addOrder(buyer, seller, 600, "refunded", "refunded", new Date(now - 6000)),
    await addOrder(buyer, seller, 700, "delivered", "paid", monthStart(11)), // first moment of the 12 months
    await addOrder(buyer, seller, 800, "delivered", "paid", new Date(monthStart(11).getTime() - 1)), // just too old
    await addOrder(buyer, seller, 900, "delivered", "paid", monthStart(3)), // still the month before in UTC
  ];
  await reviews.insertMany([null, new Date()].map((deletedAt, i) => ({
    orderId: i ? new ObjectId() : reviewed, reviewerId: buyer._id, sellerId: seller._id, listingId: active,
    rating: 5, comment: `Test ${run}`, createdAt: new Date(), deletedAt,
  })));
  await applications.insertMany([
    { status: "pending", reviewedAt: null }, { status: "approved", reviewedAt: new Date() },
    { status: "approved", reviewedAt: monthStart(2) }, { status: "rejected", reviewedAt: new Date() },
  ].map((fields) => ({
    userId: seller._id, businessName: "Test", businessDescription: null, nidOrDocument: null,
    reviewedBy: admin._id, createdAt: new Date(), rejectionReason: null, ...fields,
  })));

  // Buyer
  res = await get("/user/overview", buyer);
  same("buyer totals", [res.totalOrders, res.amountSpent, res.wishlistCount], [9, 3000, 1]);
  same("buyer: newest 5 orders", res.recentOrders.map(({ amount }) => amount), [100, 200, 300, 400, 500]);
  check("buyer: no removed review", res.recentReviews.length === 1 && res.recentReviews[0].title === "Item 100", res);

  // Seller
  res = await get("/seller/overview", seller);
  same("seller listings", res.totalListings, { total: 5, active: 2, pending: 1, sold: 1 });
  same("seller orders, revenue, shipments", [res.totalOrdersReceived, res.totalSalesRevenue, res.pendingShipments], [6, 3000, 1]);
  same("seller: newest 5 paid orders", res.recentOrders.map(({ amount }) => amount), [100, 200, 300, 600, 900]);
  check("seller: buyer name, no session id", res.recentOrders[0].buyer.name === "buyer" && !("sessionId" in res.recentOrders[0]), res);
  const expected = months.map((month, i) => ({ month, revenue: { 0: 700, 8: 900, 11: 600 }[i] ?? 0 }));
  same("seller revenue trend", await get("/seller/revenue-trends", seller), expected);
  same("the last 4 months", await get("/seller/revenue-trends?months=4", seller), expected.slice(-4));
  for (const months of [0, 13, "x"]) {
    res = await call("GET", `/api/analytics/seller/revenue-trends?months=${months}`, seller);
    check(`months=${months} gets 422`, res.status === 422, res);
  }
  same("another account sees nothing of it", (await get("/user/overview", seller)).totalOrders, 0);

  // Admin, compared with a manual count
  const [allUsers, allListings, allOrders, allApplications, allCategories] = await Promise.all(
    [users, listings, orders, applications, categories].map((collection) => collection.find().toArray()),
  );
  const count = (rows, field, value) => rows.filter((row) => row[field] === value).length;
  const kept = allListings.filter(({ deletedAt }) => !deletedAt);
  const paid = allOrders.filter(({ paymentStatus }) => paymentStatus === "paid");
  const [pendingSellers, approvedSellers] = ["pending", "approved"].map((status) => count(allUsers, "sellerStatus", status));
  same("admin overview", await get("/admin/overview", admin), {
    totalUsers: allUsers.length,
    totalSellers: { total: pendingSellers + approvedSellers, pending: pendingSellers, approved: approvedSellers },
    totalListings: {
      total: kept.length, active: count(kept, "status", "approved"), pending: count(kept, "status", "pending"), sold: count(kept, "status", "sold"),
    },
    totalOrders: paid.length,
    totalRevenue: sum(paid),
    monthlyListingTrend: trend(allListings, "listings"),
    monthlyOrderTrend: trend(paid, "orders"),
    monthlyRevenueTrend: trend(paid, "revenue", sum),
  });

  const publicListings = kept.filter(({ status, sellerIsBanned }) => status === "approved" && !sellerIsBanned);
  res = await get("/admin/categories", admin);
  const manual = allCategories
    .map(({ _id, name }) => ({ name, listingCount: publicListings.filter(({ categoryId }) => categoryId.equals(_id)).length }))
    .filter(({ listingCount }) => listingCount);
  const byName = (rows) => Object.fromEntries(rows.map(({ name, listingCount }) => [name, listingCount]).sort());
  same("categories", byName(res), byName(manual));
  check("most popular first", res.every((row, i) => !i || res[i - 1].listingCount >= row.listingCount), res);

  res = await get("/admin/applications", admin);
  same("pending applications", res.pendingCount, count(allApplications, "status", "pending"));
  check("applications by status", res.byStatus.length === 3 && res.byStatus.every((row) => row.count === count(allApplications, "status", row.status)), res);
  const approved = allApplications.filter(({ status }) => status === "approved");
  same("approval trend", res.approvalTrend, trend(approved, "approvals", undefined, "reviewedAt"));
} finally {
  const owned = { userId: { $in: [...userIds, ...userIds.map(String)] } };
  await Promise.all([
    listings.deleteMany({ _id: { $in: listingIds } }),
    orders.deleteMany({ _id: { $in: orderIds } }),
    reviews.deleteMany({ reviewerId: { $in: userIds } }),
    ...["sellerApplications", "notifications", "session", "account"].map((name) => db.collection(name).deleteMany(owned)),
    users.deleteMany({ _id: { $in: userIds } }),
  ]);
  await client.close();
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
