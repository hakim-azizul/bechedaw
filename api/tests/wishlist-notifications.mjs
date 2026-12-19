// Checks the wishlist and notification endpoints (TASK-S-31, Q-112) against the local API.
// Start the API with "npm run dev", then run this in api/:
//   node --env-file=.env tests/wishlist-notifications.mjs
// It makes its own accounts and listings in the development database and removes them at the end.
import { MongoClient, ObjectId } from "mongodb";

const { API_URL, CLIENT_ORIGIN, MONGODB_DB, MONGODB_URI } = process.env;
if (MONGODB_DB !== "bechedaw-dev" || new URL(API_URL).hostname !== "localhost") {
  throw new Error("Only run this against the local API and the development database.");
}

const client = await new MongoClient(MONGODB_URI).connect();
const db = client.db(MONGODB_DB);
const users = db.collection("users");
const listings = db.collection("listings");
const notifications = db.collection("notifications");

const userIds = [];
const listingIds = [];
let passed = 0;
let failed = 0;

function check(name, isOk, answer) {
  if (isOk) passed++;
  else failed++;
  console.log(isOk ? "ok  " : "FAIL", name, isOk ? "" : JSON.stringify(answer));
}

async function call(method, path, { token, cookie, body } = {}) {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      Origin: CLIENT_ORIGIN,
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(cookie && { Cookie: cookie }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  const cookies = res.headers.getSetCookie().map((value) => value.split(";")[0]);
  return { status: res.status, ...json, cookie: cookies.join("; ") };
}

const run = Date.now();
const credentials = (name) => ({ email: `test-${name}-${run}@example.com`, password: "Testpass1" });
const getToken = async (cookie) => (await call("GET", "/api/auth/token", { cookie })).token;

async function register(name) {
  const res = await call("POST", "/api/auth/register", { body: { name, ...credentials(name), intent: "buy" } });
  if (res.status !== 201) throw new Error(`Registering failed: ${JSON.stringify(res)}`);
  const _id = new ObjectId(res.data.userId);
  userIds.push(_id);
  return { _id, token: await getToken(res.cookie) };
}

async function addListing(title, sellerId, categoryId, status = "approved") {
  const _id = new ObjectId();
  listingIds.push(_id);
  const createdAt = new Date(run + listingIds.length); // each one is newer than the one before
  await listings.insertOne({
    _id, title, description: "Test", images: [], price: 500, categoryId, condition: "used", location: "Dhaka",
    sellerId, status, isFeatured: false, views: 0, createdAt, updatedAt: createdAt, reservedBy: null,
    reservedUntil: null, deletedAt: null, rejectionReason: null, sellerIsBanned: false,
  });
  return _id;
}

const titles = (res) => res.data.map((item) => item.title).join();

async function checkWishlist(buyer, other, admin) {
  const path = "/api/wishlist";
  const { _id: categoryId } = await categoryOrFail();
  const saved = [];
  for (const n of [1, 2, 3, 4, 5]) saved.push(await addListing(`Item ${n}`, other._id, categoryId));
  const pending = await addListing("Pending item", other._id, categoryId, "pending");
  const [sold, rejected, deleted, banned] = saved;
  let res;

  check("guest gets 401", (await call("GET", path)).status === 401);
  check("admin gets 403", (await call("GET", path, admin)).status === 403);
  res = await call("GET", path, buyer);
  check("empty wishlist", res.status === 200 && res.data.length === 0 && res.meta.total === 0, res);

  for (const id of saved) res = await call("POST", `${path}/${id}`, buyer);
  check("five added", res.data.count === 5 && res.data.wishlist.length === 5, res);
  res = await call("POST", `${path}/${sold}`, buyer);
  check("adding twice keeps five", res.data.count === 5, res);
  res = await Promise.all([1, 2, 3].map(() => call("POST", `${path}/${rejected}`, buyer)));
  check("adding at the same time keeps five", res.every(({ data }) => data.count === 5), res);
  const { wishlist } = await users.findOne({ _id: buyer._id });
  check("ids are saved as ObjectId", wishlist.every((id) => id instanceof ObjectId));
  check("pending listing gets 404", (await call("POST", `${path}/${pending}`, buyer)).status === 404);
  check("unknown listing gets 404", (await call("POST", `${path}/${new ObjectId()}`, buyer)).status === 404);
  check("malformed id gets 404", (await call("POST", `${path}/abc`, buyer)).status === 404);

  res = await call("GET", `${path}?limit=2&page=1`, buyer);
  check("first page, newest first", titles(res) === "Item 5,Item 4" && res.meta.total === 5 && res.meta.hasNext, res);
  check("unknown query field gets 422", (await call("GET", `${path}?x=1`, buyer)).status === 422);

  res = await call("GET", `/api/listings/${sold}`, buyer);
  check("isWishlisted is true for the buyer", res.data.isWishlisted === true, res);
  res = await call("GET", `/api/listings/${sold}`, other);
  check("isWishlisted is false for another user", res.data.isWishlisted === false, res);
  res = await call("GET", `/api/listings/${sold}`);
  check("isWishlisted is missing for a guest", !("isWishlisted" in res.data), res);

  await listings.updateOne({ _id: sold }, { $set: { status: "sold" } });
  await listings.updateOne({ _id: rejected }, { $set: { status: "rejected", rejectionReason: "Private" } });
  await listings.updateOne({ _id: deleted }, { $set: { deletedAt: new Date() } });
  await listings.updateOne({ _id: banned }, { $set: { sellerIsBanned: true } });

  res = await call("GET", path, buyer);
  const find = (id) => res.data.find((item) => item._id === String(id));
  check("deleted and banned are left out", res.data.length === 3 && res.meta.total === 3, res);
  check("sold is shown", find(sold)?.status === "sold" && !!find(sold).title, res);
  check("rejected has only id and status", Object.keys(find(rejected) ?? {}).sort().join() === "_id,status", res);
  res = await call("GET", path, other);
  check("another user's wishlist is empty", res.data.length === 0, res);

  // Four ids are still saved, but the listing of the banned seller is not counted (Q-112).
  res = await call("DELETE", `${path}/${deleted}`, buyer);
  check("removing a deleted listing, count 3", res.status === 200 && res.data.removed && res.data.count === 3, res);
  res = await call("DELETE", `${path}/${deleted}`, buyer);
  check("removing it again, count 3", res.status === 200 && res.data.count === 3, res);
  res = await call("GET", "/api/users/me", buyer);
  check("wishlistCount is 3", res.data.wishlistCount === 3, res);

  res = await call("POST", "/api/auth/login", { body: credentials("buyer") });
  check("login works with a filled wishlist", res.status === 200 && !!(await getToken(res.cookie)), res);
}

async function checkNotifications(buyer, other, admin) {
  const path = "/api/notifications";
  const make = (userId, n, isRead = false) => ({
    _id: new ObjectId(), userId, type: "order_status", title: `n${n}`, message: "Test", isRead,
    relatedId: null, createdAt: new Date(run + n * 1000),
  });
  const first = make(buyer._id, 1);
  await notifications.insertMany([
    first, make(buyer._id, 2), make(buyer._id, 3, true), make(buyer._id, 4), make(other._id, 1),
  ]);
  const unread = async (user) => (await call("GET", `${path}/unread-count`, user)).data.unread;
  const markFirst = (user) => call("POST", `${path}/${first._id}/read`, user);
  let res;

  check("guest gets 401", (await call("GET", path)).status === 401);
  res = await call("GET", path, buyer);
  check("only own, newest first", titles(res) === "n4,n3,n2,n1" && !("userId" in res.data[0]), res);
  res = await call("GET", `${path}?isRead=false&limit=2`, buyer);
  check("unread only, two per page", titles(res) === "n4,n2" && res.meta.total === 3, res);
  res = await call("GET", `${path}?isRead=true`, buyer);
  check("read only", titles(res) === "n3", res);
  check("wrong isRead gets 422", (await call("GET", `${path}?isRead=maybe`, buyer)).status === 422);

  check("three unread", (await unread(buyer)) === 3);
  check("another user cannot mark it", (await markFirst(other)).status === 404);
  check("an admin cannot mark it", (await markFirst(admin)).status === 404);
  check("still three unread", (await unread(buyer)) === 3);
  res = await markFirst(buyer);
  check("mark one as read", res.data.isRead === true && (await unread(buyer)) === 2, res);
  check("mark it again", (await markFirst(buyer)).status === 200);
  res = await call("POST", `${path}/read-all`, buyer);
  check("mark all as read", res.data.updated === 2 && (await unread(buyer)) === 0, res);
  check("another user's stay unread", (await unread(other)) === 1);
}

async function categoryOrFail() {
  const category = await db.collection("categories").findOne();
  if (!category) throw new Error('Run "npm run seed:categories" first.');
  return category;
}

try {
  const buyer = await register("buyer");
  const other = await register("other");
  const admin = await register("admin");
  await users.updateOne({ _id: admin._id }, { $set: { role: "admin" } });
  await checkWishlist(buyer, other, admin);
  await checkNotifications(buyer, other, admin);
} finally {
  const owned = { userId: { $in: [...userIds, ...userIds.map(String)] } };
  await Promise.all([
    notifications.deleteMany(owned),
    db.collection("session").deleteMany(owned),
    db.collection("account").deleteMany(owned),
    listings.deleteMany({ _id: { $in: listingIds } }),
    users.deleteMany({ _id: { $in: userIds } }),
  ]);
  await client.close();
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
