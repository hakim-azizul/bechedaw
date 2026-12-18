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
