import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { env } from "./env.js";
import { client, db } from "./mongo.js";

// input: false means a client can never set the field; only our own code can.
const text = { type: "string", required: false, defaultValue: null, input: false } as const;

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL, // the web origin: auth is reached through the Next.js proxy
  secret: env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }), // passing the client turns on transactions
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  rateLimit: { enabled: false }, // its counter is per instance; ours is shared through MongoDB
  user: {
    modelName: "users",
    fields: { image: "profileImage" },
    additionalFields: {
      role: { type: "string", required: true, defaultValue: "user", input: false },
      sellerStatus: text,
      phone: text,
      address: text,
      businessName: text,
      businessDescription: text,
      isBanned: { type: "boolean", required: true, defaultValue: false, input: false },
      banReason: text,
      bannedAt: { type: "date", required: false, defaultValue: null, input: false },
      wishlist: { type: "string[]", required: true, defaultValue: () => [], input: false, returned: false },
    },
  },
  plugins: [
    jwt({
      disableSettingJwtHeader: true, // the token comes only from GET /api/auth/token
      jwt: {
        audience: env.BETTER_AUTH_AUDIENCE, // the issuer defaults to baseURL
        definePayload: ({ user }) => ({ role: user.role }), // `sub` (the user id) is added by the plugin
      },
    }),
  ],
});
