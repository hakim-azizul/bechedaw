// Helpers for the dashboard lists: their filters and sort live in the page URL, so a refresh, the back
// button and a shared link all show the same list.

// Reads the named parameters from the URL. Empty ones are left out, because the API refuses them.
export function readParams<N extends string>(
  params: Record<string, string | string[] | undefined>,
  names: readonly N[],
): Partial<Record<N, string>> {
  return Object.fromEntries(names.map((name) => [name, [params[name]].flat()[0]?.trim()]).filter(([, value]) => value));
}

const BY_DATE = { newest: "Newest first", oldest: "Oldest first" };
const BY_PRICE = { price_asc: "Price: low to high", price_desc: "Price: high to low" };

// The sorts that each kind of list offers; the first is the default. The API allows the same names.
export const LIST_SORTS = {
  date: BY_DATE,
  users: { ...BY_DATE, name: "Name: A to Z" },
  amount: { ...BY_DATE, amount_desc: "Amount: high to low", amount_asc: "Amount: low to high" },
  rating: { ...BY_DATE, rating_desc: "Rating: high to low", rating_asc: "Rating: low to high" },
  listings: { ...BY_DATE, ...BY_PRICE, popular: "Most views" },
  wishlist: { ...BY_DATE, ...BY_PRICE },
};
