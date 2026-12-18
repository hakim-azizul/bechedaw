import { APIError } from "better-auth/api";
import { ObjectId } from "mongodb";
import { auth } from "../../config/betterAuth.js";
import { client, db } from "../../config/mongo.js";
import { HttpError } from "../../middleware/errors.js";
import type { RegisterInput } from "./auth.validation.js";

// Creates the account and its session. A seller also becomes pending with an open application.
export async function register({ name, email, password, ...choice }: RegisterInput, headers: Headers) {
  const result = await auth.api
    .signUpEmail({ body: { name, email, password }, headers, returnHeaders: true })
    .catch((err) => {
      if (err instanceof APIError && err.body?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        throw new HttpError(409, "ERR_EMAIL_EXISTS", "An account with this email already exists.");
      }
      throw err;
    });

  const userId = result.response.user.id;
  if (choice.intent === "sell") await startSelling(new ObjectId(userId), choice.businessName);

  const selling = choice.intent === "sell";
  return {
    headers: result.headers,
    data: { userId, role: selling ? "seller" : "user", sellerStatus: selling ? "pending" : null },
  };
}

// One transaction, so a pending seller never exists without an application for the admin to review.
async function startSelling(userId: ObjectId, businessName: string) {
  const now = new Date();
  await client.withSession((session) =>
    session.withTransaction(async () => {
      await db
        .collection("users")
        .updateOne(
          { _id: userId },
          { $set: { role: "seller", sellerStatus: "pending", businessName, updatedAt: now } },
          { session },
        );
      await db.collection("sellerApplications").insertOne(
        {
          userId,
          businessName,
          businessDescription: null,
          nidOrDocument: null,
          status: "pending",
          reviewedBy: null,
          reviewedAt: null,
          createdAt: now,
          rejectionReason: null,
        },
        { session },
      );
    }),
  );
}

export async function login(body: { email: string; password: string }, headers: Headers) {
  const result = await auth.api.signInEmail({ body, headers, returnHeaders: true }).catch((err) => {
    if (err instanceof APIError && err.statusCode === 401) {
      throw new HttpError(401, "ERR_INVALID_CREDENTIALS", "Wrong email or password.");
    }
    throw err;
  });

  const { role, sellerStatus, isBanned } = result.response.user;
  return { headers: result.headers, data: { user: { role, sellerStatus, isBanned } } };
}

// Reads the session from the cookie, or answers 401.
export async function getSession(headers: Headers) {
  const result = await auth.api.getSession({ headers, returnHeaders: true });
  if (!result.response) throw new HttpError(401, "ERR_AUTH_INVALID_TOKEN", "Please log in.");

  const { id, name, email, image, role, sellerStatus, isBanned } = result.response.user;
  return {
    headers: result.headers,
    data: { user: { id, name, email, profileImage: image ?? null }, role, sellerStatus, isBanned },
  };
}

export async function logout(headers: Headers) {
  await getSession(headers);
  const result = await auth.api.signOut({ headers, returnHeaders: true });
  return { headers: result.headers, data: { loggedOut: true } };
}
