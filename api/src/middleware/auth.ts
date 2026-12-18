import type { Request, RequestHandler } from "express";
import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { env } from "../config/env.js";
import { users, type Role, type User } from "../modules/users/users.model.js";
import { HttpError } from "./errors.js";

declare global {
  namespace Express {
    interface Request {
      user?: User; // set by requireUser, or by optionalAuth when someone is logged in
    }
  }
}

// Public keys for checking tokens. jose downloads them on first use and caches them.
const jwks = createRemoteJWKSet(new URL("/api/auth/jwks", env.API_URL));

const invalidToken = () => new HttpError(401, "ERR_AUTH_INVALID_TOKEN", "Please log in.");

// Logged in and not banned. Every protected route starts with this guard.
export const requireUser: RequestHandler = async (req, _res, next) => {
  const user = await authenticate(req);
  if (user.isBanned) throw new HttpError(403, "ERR_ACCOUNT_BANNED", "This account is banned.");
  req.user = user;
  next();
};

// For public routes that show more to a logged-in user. A missing or bad token means a guest.
export const optionalAuth: RequestHandler = async (req, _res, next) => {
  req.user = await authenticate(req).catch((err) => {
    if (err instanceof HttpError) return undefined;
    throw err;
  });
  next();
};

// Use after requireUser.
export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, "ERR_ROLE_FORBIDDEN", "Your account cannot do this.");
    }
    next();
  };

// Use after requireUser.
export const requireApprovedSeller: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "seller" || req.user.sellerStatus !== "approved") {
    throw new HttpError(403, "ERR_SELLER_NOT_APPROVED", "Only approved sellers can do this.");
  }
  next();
};

// Ownership as part of the database query, so another user's document is simply not found (404).
// Example: findOne({ _id, ...ownedBy(user, "buyerId", "sellerId") }). Admins match everything.
export function ownedBy(user: User, ...ownerFields: string[]) {
  return user.role === "admin" ? {} : { $or: ownerFields.map((field) => ({ [field]: user._id })) };
}

// The token only proves who is calling. Role, seller status and ban always come from the database,
// so a change applies on the very next request.
async function authenticate(req: Request): Promise<User> {
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) throw invalidToken();

  const userId = await verifyJwt(token);
  const user = await users.findOne({ _id: userId });
  if (!user) throw invalidToken();
  return user;
}

async function verifyJwt(token: string): Promise<ObjectId> {
  const { payload } = await jwtVerify(token, jwks, {
    issuer: env.BETTER_AUTH_URL,
    audience: env.BETTER_AUTH_AUDIENCE,
    algorithms: ["EdDSA"],
    requiredClaims: ["exp"],
  }).catch((err) => {
    if (err instanceof errors.JWTExpired) {
      throw new HttpError(401, "ERR_AUTH_TOKEN_EXPIRED", "Your session token has expired.");
    }
    // Not the caller's fault: the public keys could not be downloaded. This becomes a 500.
    const keysUnavailable = ["ERR_JWKS_TIMEOUT", "ERR_JWKS_INVALID", "ERR_JOSE_GENERIC"];
    if (!(err instanceof errors.JOSEError) || keysUnavailable.includes(err.code)) throw err;
    throw invalidToken();
  });

  if (!/^[a-f0-9]{24}$/i.test(payload.sub ?? "")) throw invalidToken();
  return new ObjectId(payload.sub);
}
