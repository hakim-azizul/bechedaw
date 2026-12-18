import { cache } from "react";

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
};

// Server only. Public data, so no login is needed. Throws when the API fails, which shows the error page.
export async function getCategories({ activeOnly }: { activeOnly: boolean }): Promise<Category[]> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/categories?activeOnly=${activeOnly}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error(`The categories could not be loaded (${res.status}).`);
  return (await res.json()).data;
}

// Server only. Returns null for an unknown or inactive category. cache() shares the answer between the
// page and its title within one request.
export const getCategory = cache(async (slug: string): Promise<Category | null> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/categories/${encodeURIComponent(slug)}`,
    { cache: "no-store" },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The category could not be loaded (${res.status}).`);
  return (await res.json()).data;
});
