import { api } from "@/lib/api";

// What was saved or removed since the website was opened. After the back button Next.js shows its old
// copy of a listing page, and loading the page again would count as a view. The user id is part of
// the key, because someone else can log in without a reload.
const changes = new Map<string, boolean>();

export async function setSaved(userId: string, listingId: string, isSaved: boolean) {
  await api(`/wishlist/${listingId}`, isSaved ? "POST" : "DELETE");
  changes.set(userId + listingId, isSaved);
}

export function getChange(userId: string, listingId: string) {
  return changes.get(userId + listingId);
}
