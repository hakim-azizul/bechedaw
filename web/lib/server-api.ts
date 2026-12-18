import { cookies } from "next/headers";
import { cache } from "react";

const API = `${process.env.NEXT_PUBLIC_API_URL}/api`;

// Server only: loads private data for the logged-in user. Call guardDashboard first.
// Throws when the API fails, which shows the error page.
export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(API + path, {
    headers: { Authorization: `Bearer ${await getToken()}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${path} could not be loaded (${res.status}).`);
  return (await res.json()).data;
}

// Exchanges the login cookie for a short-lived token. cache() shares it within one page request only.
export const getToken = cache(async (): Promise<string> => {
  const res = await fetch(`${API}/auth/token`, {
    headers: { Cookie: (await cookies()).toString() },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`The login token could not be loaded (${res.status}).`);
  return (await res.json()).token;
});
