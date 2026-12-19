// Checks the admin user list, ban and unban (TASK-S-32) against the local API, with Stripe in test mode.
// Start the API with "npm run dev", then run this in api/:
//   node --env-file=.env tests/user-management.mjs
// It makes its own accounts, listings and orders in the development database and removes them at the end.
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
const [users, listings, orders] = ["users", "listings", "orders"].map((name) => db.collection(name));

const run = Date.now();
const userIds = [];
const listingIds = [];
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

const credentials = (name) => ({ email: `test-${name}-${run}@example.com`, password: "Testpass1" });

async function register(name, changes) {
  const res = await call("POST", "/api/auth/register", null, { name, ...credentials(name), intent: "buy" });
  if (res.status !== 201) throw new Error(`Registering failed: ${JSON.stringify(res)}`);
  const _id = new ObjectId(res.data.userId);
  userIds.push(_id);
  if (changes) await users.updateOne({ _id }, { $set: changes });
  const { token } = await call("GET", "/api/auth/token", { cookie: res.cookie });
  return { _id, cookie: res.cookie, token };
}

async function addListing(title, seller, categoryId) {
  const _id = new ObjectId();
  listingIds.push(_id);
  const createdAt = new Date();
  await listings.insertOne({
    _id, title: `${title} ${run}`, description: "Test", images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"],
    price: 500, categoryId, condition: "used", location: "Dhaka", sellerId: seller._id, status: "approved",
    isFeatured: false, views: 0, createdAt, updatedAt: createdAt, reservedBy: null, reservedUntil: null,
    deletedAt: null, rejectionReason: null, sellerIsBanned: false,
  });
  return _id;
}

// Opens a real payment page at Stripe.
async function checkout(buyer, listingId) {
  const buyerContact = { name: "Test", phone: "01700000000" };
  const res = await call("POST", "/api/orders/checkout", buyer, { listingId, shippingAddress: "Dhaka", buyerContact });
  if (res.status !== 201) throw new Error(`Checkout failed: ${JSON.stringify(res)}`);
  return orders.findOne({ _id: new ObjectId(res.data.orderId) });
}

async function checkCancelled(name, { _id, listingId, sessionId }) {
  const [order, listing, payment, session] = await Promise.all([
    orders.findOne({ _id }),
    listings.findOne({ _id: listingId }),
    db.collection("payments").findOne({ transactionId: sessionId }),
    stripe.checkout.sessions.retrieve(sessionId),
  ]);
  check(`${name}: order cancelled by an admin`, order.status === "cancelled" && order.timeline.at(-1).byRole === "admin", order);
  check(`${name}: listing is free`, listing.reservedBy === null && listing.reservedUntil === null, listing);
  check(`${name}: payment failed, Stripe page closed`, payment.status === "failed" && session.status === "expired", payment);
}

try {
  const category = await db.collection("categories").findOne();
  if (!category) throw new Error('Run "npm run seed:categories" first.');
  const approved = { role: "seller", sellerStatus: "approved" };
  const [admin, admin2, buyer, other, seller, seller2] = await Promise.all([
    register("admin", { role: "admin" }),
    register("admin2", { role: "admin" }),
    register("buyer"),
    register("other"),
    register("seller", approved),
    register("seller2", approved),
  ]);
  const ban = (user, by = admin, body = { reason: "Test ban" }) => call("POST", `/api/users/${user._id}/ban`, by, body);
  const unban = (user, by = admin) => call("POST", `/api/users/${user._id}/unban`, by);
  let res;

  // Access
  const guarded = [["GET", ""], ["GET", `/${other._id}`], ["POST", `/${other._id}/ban`], ["POST", `/${other._id}/unban`]];
  for (const [method, path] of guarded) {
    const [guest, user] = [await call(method, `/api/users${path}`), await call(method, `/api/users${path}`, seller)];
    check(`${method} /users${path && "/:id"}${path.slice(25)}: guest 401, seller 403`, guest.status === 401 && user.status === 403, [guest, user]);
  }
  check("own profile still works", (await call("GET", "/api/users/me", buyer)).status === 200);

  // List
  res = await call("GET", `/api/users?q=TEST-buyer-${run}`, admin);
  check("search by email, any case", res.data.length === 1 && res.data[0].name === "buyer" && res.meta.total === 1, res);
  check("no private fields", !["wishlist", "password", "emailVerified"].some((field) => field in res.data[0]), res);
  res = await call("GET", `/api/users?q=-${run}@&limit=1`, admin);
  check("only buyers, in pages", res.data.length === 1 && res.meta.total === 2 && res.meta.hasNext, res);
  check("regex characters are plain text", (await call("GET", "/api/users?q=.*", admin)).data.length === 0);
  check("unknown query field gets 422", (await call("GET", "/api/users?role=admin", admin)).status === 422);

  // Protection
  check("ban without a reason gets 422", (await ban(buyer, admin, { reason: " " })).status === 422);
  for (const [name, target] of [["another admin", admin2], ["yourself", admin]]) {
    res = [await ban(target), await unban(target)];
    check(`banning ${name} gets 403`, res.every(({ status, error }) => status === 403 && error.code === "ERR_ADMIN_PROTECTED"), res);
  }
  check("unknown user gets 404", (await ban({ _id: new ObjectId() })).status === 404);

  // Orders: one at each of the two sellers, one already paid, and one of an uninvolved buyer.
  const [ofSeller, ofBuyer, paidItem, untouched] = await Promise.all([
    addListing("A", seller, category._id), addListing("B", seller2, category._id),
    addListing("C", seller, category._id), addListing("D", seller2, category._id),
  ]);
  const [sale, purchase, paid, neutral] = await Promise.all([
    checkout(other, ofSeller), checkout(buyer, ofBuyer), checkout(other, paidItem), checkout(other, untouched),
  ]);
  await orders.updateOne({ _id: paid._id }, { $set: { status: "confirmed", paymentStatus: "paid" } });
  await listings.updateOne({ _id: paidItem }, { $set: { status: "sold", reservedBy: null, reservedUntil: null } });

  res = await call("GET", `/api/users/${buyer._id}`, admin);
  check("details with orders", res.data.user.name === "buyer" && res.data.orders.length === 1 && res.data.orders[0]._id === String(purchase._id), res);
  check("unknown details get 404", (await call("GET", `/api/users/${new ObjectId()}`, admin)).status === 404);

  // Ban a seller
  const search = async () => (await call("GET", `/api/listings?q=${run}`)).meta.total;
  const before = await search();
  res = await ban(seller);
  check("ban a seller", res.status === 200 && res.data.isBanned && res.data.banReason === "Test ban" && !!res.data.bannedAt, res);
  check("listings are hidden", before - (await search()) === 1 && (await call("GET", `/api/listings/${ofSeller}`)).status === 404);
  await checkCancelled("seller's order", sale);
  check("paid order continues", (await orders.findOne({ _id: paid._id })).status === "confirmed");
  const told = await db.collection("notifications").find({ userId: other._id }).toArray();
  check("the buyer is told once", told.length === 1 && told[0].relatedId.equals(sale._id), told);
  res = await call("GET", "/api/users/me", seller);
  check("old token is refused", res.status === 403 && res.error.code === "ERR_ACCOUNT_BANNED", res);
  check("login session is gone", (await call("GET", "/api/auth/session", { cookie: seller.cookie })).status === 401);
  res = await call("POST", "/api/auth/login", null, credentials("seller"));
  check("login only tells about the ban", res.status === 200 && res.data.user.isBanned === true, res);

  // Ban a buyer, twice
  res = [await ban(buyer), await ban(buyer, admin, { reason: "Second reason" })];
  check("banning twice works", res.every(({ status }) => status === 200) && res[1].data.banReason === "Second reason", res);
  await checkCancelled("buyer's order", purchase);
  check("other orders are untouched", (await orders.findOne({ _id: neutral._id })).status === "pending");

  // Removing a listing uses the same cleanup
  res = await call("POST", `/api/listings/${untouched}/remove`, admin, { reason: "Test" });
  check("removing a listing cancels one order", res.status === 200 && res.data.cancelledOrders === 1, res);
  await checkCancelled("removed listing", neutral);

  // Unban
  res = await unban(seller);
  const { isBanned, banReason, bannedAt } = await users.findOne({ _id: seller._id });
  check("unban", res.status === 200 && res.data.isBanned === false && !isBanned && banReason === null && bannedAt === null, res);
  check("listings are back", (await call("GET", `/api/listings/${ofSeller}`)).status === 200);
  check("the seller can work again", (await call("GET", "/api/users/me", seller)).status === 200);
} finally {
  const owned = { userId: { $in: [...userIds, ...userIds.map(String)] } };
  const mine = { listingId: { $in: listingIds } };
  const orderIds = (await orders.find(mine).toArray()).map(({ _id, sessionId }) => ({ _id, sessionId }));
  // Nothing may stay payable at Stripe when a check failed halfway.
  await Promise.all(orderIds.map(({ sessionId }) => sessionId && stripe.checkout.sessions.expire(sessionId).catch(() => {})));
  await Promise.all([
    db.collection("payments").deleteMany({ orderId: { $in: orderIds.map(({ _id }) => _id) } }),
    orders.deleteMany(mine),
    db.collection("notifications").deleteMany(owned),
    db.collection("session").deleteMany(owned),
    db.collection("account").deleteMany(owned),
    listings.deleteMany({ _id: { $in: listingIds } }),
    users.deleteMany({ _id: { $in: userIds } }),
  ]);
  await client.close();
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
