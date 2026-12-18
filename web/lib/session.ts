import { cookies } from "next/headers";
import { cache } from "react";

export type Session = {
  user: { id: string; name: string; email: string; profileImage: string | null };
  role: "user" | "seller" | "admin";
  sellerStatus: "pending" | "approved" | "rejected" | null;
  isBanned: boolean;
};

// Server only: asks the API who is logged in, with values fresh from the database.
// Returns null for guests and throws when the API fails, so an outage never looks like a logout.
// cache() shares one answer between all components of the same request.
export const getSession = cache(async (): Promise<Session | null> => {
  const cookieStore = await cookies();
  if (!cookieStore.getAll().some(({ name }) => name.endsWith("better-auth.session_token"))) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/session`, {
    headers: { Cookie: cookieStore.toString() },
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`The session could not be loaded (${res.status}).`);
  return (await res.json()).data;
});
