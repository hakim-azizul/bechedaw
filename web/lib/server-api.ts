import { cookies } from "next/headers";
import { cache } from "react";

export type PageMeta = { page: number; limit: number; total: number; totalPages: number; hasNext: boolean };

const API = `${process.env.NEXT_PUBLIC_API_URL}/api`;

// Server only: loads private data for the logged-in user. Call guardDashboard first.
// Throws when the API fails, which shows the error page.
export async function apiGet<T>(path: string): Promise<T> {
  return (await load(path)).data;
}

// The same for a list in pages.
export function apiGetPage<T>(path: string): Promise<{ data: T[]; meta: PageMeta }> {
  return load(path);
}

async function load(path: string) {
  const res = await fetch(API + path, {
    headers: { Authorization: `Bearer ${await getToken()}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${path} could not be loaded (${res.status}).`);
  return res.json();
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
