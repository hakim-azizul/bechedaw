// Checks the sort of the dashboard lists (Q-119): only allowed names, the right order, and pages that
// neither repeat nor skip an item. Start the API with "npm run dev", then run this in api/:
//   node --env-file=.env tests/list-sorting.mjs
// It makes its own accounts, listings, orders, payments and reviews in the development database, and
// removes them at the end. No Stripe call is made.
import { MongoClient, ObjectId } from "mongodb";

const { API_URL, CLIENT_ORIGIN, MONGODB_DB, MONGODB_URI } = process.env;
if (MONGODB_DB !== "bechedaw-dev" || new URL(API_URL).hostname !== "localhost") {
  throw new Error("Only run this against the local API and the development database.");
}

const client = await new MongoClient(MONGODB_URI).connect();
const db = client.db(MONGODB_DB);
const [users, listings, orders, payments, reviews] = ["users", "listings", "orders", "payments", "reviews"].map((name) =>
  db.collection(name),
);

const run = Date.now();
const DAY = "2001-02-04"; // a day without other payments, so the transactions list holds only ours
const userIds = [];
let passed = 0;
let failed = 0;

function check(name, isOk, answer) {
  if (isOk) passed++;
  else failed++;
  console.log(isOk ? "ok  " : "FAIL", name, isOk ? "" : JSON.stringify(answer));
}

async function call(path, user) {
  const res = await fetch(API_URL + path, {
    headers: { Origin: CLIENT_ORIGIN, ...(user && { Authorization: `Bearer ${user.token}` }) },
  });
  return { status: res.status, ...(await res.json()) };
}

async function register(key, name, changes) {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { Origin: CLIENT_ORIGIN, "Content-Type": "application/json" },
    body: JSON.stringify({ name, email: `test-${key}-${run}@example.com`, password: "Testpass1", intent: "buy" }),
  });
  const json = await res.json();
  if (res.status !== 201) throw new Error(`Registering failed: ${JSON.stringify(json)}`);
  const _id = new ObjectId(json.data.userId);
  userIds.push(_id);
  if (changes) await users.updateOne({ _id }, { $set: changes });
  const cookie = res.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  const token = (await (await fetch(`${API_URL}/api/auth/token`, { headers: { Cookie: cookie } })).json()).token;
  return { _id, token };
}

// Reads every page of a list, one item a page, and returns `field` of each item in the order shown.
async function allPages(path, user, field = "_id") {
  const values = [];
  for (let page = 1; page <= 10; page++) {
    const res = await call(`${path}${path.includes("?") ? "&" : "?"}limit=1&page=${page}`, user);
    if (res.status !== 200) return res;
    values.push(...res.data.map((item) => field.split(".").reduce((value, key) => value?.[key], item)));
    if (!res.meta.hasNext) break;
  }
  return values;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const at = (minutes) => new Date(`${DAY}T12:${String(minutes).padStart(2, "0")}:00+06:00`);

try {
  const category = await db.collection("categories").findOne();
  if (!category) throw new Error('Run "npm run seed:categories" first.');
  const [admin, buyer, seller] = await Promise.all([
    register("admin", "Admin", { role: "admin" }),
    register("buyer", "Zed", null),
    register("seller", "Seller", { role: "seller", sellerStatus: "approved" }),
  ]);
  await register("amy", "amy"); // one after the other, so "oldest" knows their order
  await register("bob", "Bob");

  // Three listings, three paid orders, three payments and three reviews. Each has another rank by date
  // than by price, views, amount or rating, so a wrong sort shows.
  const rows = [
    { minute: 1, price: 300, views: 5, rating: 2 },
    { minute: 2, price: 100, views: 9, rating: 5 },
    { minute: 3, price: 200, views: 1, rating: 3 },
  ].map((row) => ({ ...row, listingId: new ObjectId(), orderId: new ObjectId(), title: `Sort ${row.minute} ${run}` }));
  await listings.insertMany(
    rows.map(({ listingId, title, price, views, minute }) => ({
      _id: listingId, title, description: "Test", images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
      price, categoryId: category._id, condition: "used", location: "Dhaka", sellerId: seller._id, status: "sold",
      isFeatured: false, views, createdAt: at(minute), updatedAt: at(minute), reservedBy: null, reservedUntil: null,
      deletedAt: null, rejectionReason: null, sellerIsBanned: false,
    })),
  );
  await users.updateOne({ _id: buyer._id }, { $set: { wishlist: rows.map(({ listingId }) => listingId) } });
  await orders.insertMany(
    rows.map(({ orderId, listingId, title, price, minute }) => ({
      _id: orderId, buyerId: buyer._id, sellerId: seller._id, listingId, amount: price, currency: "BDT",
      status: "delivered", paymentStatus: "paid", shippingAddress: "Dhaka", buyerContact: { name: "Zed", phone: "01700000000" },
      snapshot: { title, price, image: "https://res.cloudinary.com/demo/image/upload/sample.jpg", sellerName: "Seller" },
      timeline: [], expiresAt: at(minute), deliveredBy: "buyer", deliveredAt: at(minute), createdAt: at(minute), updatedAt: at(minute),
    })),
  );
  await payments.insertMany(
    rows.map(({ orderId, price, minute }) => ({
      orderId, transactionId: `cs_test_sort_${minute}_${run}`, amount: price, currency: "BDT", method: "stripe",
      status: "paid", createdAt: at(minute), updatedAt: at(minute),
    })),
  );
  await reviews.insertMany(
    rows.map(({ orderId, listingId, rating, minute }) => ({
      orderId, reviewerId: buyer._id, sellerId: seller._id, listingId, rating, comment: `Sort ${run}`,
      createdAt: at(minute), deletedAt: null,
    })),
  );

  const titles = (minutes) => minutes.map((minute) => `Sort ${minute} ${run}`);
  const cases = [
    // [name, path, user, field, expected values in order]
    ["my listings, default newest", "/api/listings/mine", seller, "title", titles([3, 2, 1])],
    ["my listings, oldest", "/api/listings/mine?sort=oldest", seller, "title", titles([1, 2, 3])],
    ["my listings, price low to high", "/api/listings/mine?sort=price_asc", seller, "price", [100, 200, 300]],
    ["my listings, price high to low", "/api/listings/mine?sort=price_desc", seller, "price", [300, 200, 100]],
    ["my listings, most views", "/api/listings/mine?sort=popular", seller, "views", [9, 5, 1]],
    ["wishlist, oldest", "/api/wishlist?sort=oldest", buyer, "title", titles([1, 2, 3])],
    ["wishlist, price low to high", "/api/wishlist?sort=price_asc", buyer, "price", [100, 200, 300]],
    ["my orders, amount high to low", "/api/orders/mine?sort=amount_desc", buyer, "amount", [300, 200, 100]],
    ["my orders, oldest", "/api/orders/mine?sort=oldest", buyer, "snapshot.title", titles([1, 2, 3])],
    ["my sales, amount low to high", "/api/orders/sales?sort=amount_asc", seller, "amount", [100, 200, 300]],
    ["manage orders, amount low to high", `/api/orders?buyerId=${buyer._id}&sort=amount_asc`, admin, "amount", [100, 200, 300]],
    ["payments, amount high to low", "/api/payments/history?scope=mine&sort=amount_desc", buyer, "amount", [300, 200, 100]],
    ["transactions, oldest", `/api/admin/transactions?from=${DAY}&to=${DAY}&sort=oldest`, admin, "amount", [300, 100, 200]],
    ["transactions, amount low to high", `/api/admin/transactions?from=${DAY}&to=${DAY}&sort=amount_asc`, admin, "amount", [100, 200, 300]],
    ["my reviews, default newest", "/api/reviews/mine", buyer, "rating", [3, 5, 2]],
    ["my reviews, rating high to low", "/api/reviews/mine?sort=rating_desc", buyer, "rating", [5, 3, 2]],
    ["manage reviews, rating low to high", `/api/reviews?q=Sort ${run}&sort=rating_asc`, admin, "rating", [2, 3, 5]],
    ["manage users, name A to Z without minding case", `/api/users?q=-${run}@&sort=name`, admin, "name", ["amy", "Bob", "Zed"]],
    ["manage users, oldest", `/api/users?q=-${run}@&sort=oldest`, admin, "name", ["Zed", "amy", "Bob"]],
  ];
  for (const [name, path, user, field, expected] of cases) {
    const shown = await allPages(path, user, field);
    check(`${name}, one item a page`, same(shown, expected), shown);
  }

  // The admin lists of sellers and applications, which hold other data too: only the order of the dates.
  for (const path of ["/api/admin/sellers", "/api/seller-applications"]) {
    for (const [sort, isOldest] of [["", false], ["&sort=oldest", true]]) {
      const res = await call(`${path}?limit=50${sort}`, admin);
      const dates = res.data.map(({ createdAt }) => createdAt);
      const sorted = [...dates].sort();
      check(`${path}: ${isOldest ? "oldest" : "newest (default)"} first`, res.status === 200 && same(dates, isOldest ? sorted : sorted.reverse()), res);
    }
  }

  // Only the allowed names
  const refused = [
    ["/api/users?sort=price_asc", admin],
    ["/api/admin/sellers?sort=name", admin],
    ["/api/orders/mine?sort=rating_desc", buyer],
    ["/api/payments/history?sort=createdAt", buyer],
    ["/api/reviews/mine?sort=amount_desc", buyer],
    ["/api/wishlist?sort=popular", buyer],
    ["/api/listings/mine?sort=-createdAt", seller],
    ["/api/admin/transactions?sort[createdAt]=1", admin],
  ];
  for (const [path, user] of refused) {
    const res = await call(path, user);
    check(`${path.slice(4)} gets 422`, res.status === 422 && res.error.code === "ERR_VALIDATION", res);
  }
} finally {
  const owned = { userId: { $in: userIds } };
  const orderIds = await orders.distinct("_id", { buyerId: { $in: userIds } });
  await Promise.all([
    payments.deleteMany({ orderId: { $in: orderIds } }),
    reviews.deleteMany({ orderId: { $in: orderIds } }),
    orders.deleteMany({ _id: { $in: orderIds } }),
    listings.deleteMany({ sellerId: { $in: userIds } }),
    db.collection("notifications").deleteMany(owned),
    db.collection("session").deleteMany(owned),
    db.collection("account").deleteMany(owned),
    users.deleteMany({ _id: { $in: userIds } }),
  ]);
  await client.close();
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
