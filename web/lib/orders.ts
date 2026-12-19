import { redirect } from "next/navigation";
import { apiGetPage, getToken } from "@/lib/server-api";
import { getSession } from "@/lib/session";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";

export type Order = {
  _id: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  shippingAddress: string;
  buyerContact: { name: string; phone: string };
  snapshot: { title: string; price: number; image: string; sellerName: string };
  expiresAt: string;
  createdAt: string;
  buyer: { _id: string; name: string };
  seller: { _id: string; name: string };
};

export type OrderDetails = Order & {
  timeline: { status: OrderStatus; at: string; byRole: "buyer" | "seller" | "admin" | "system"; note: string }[];
  isListingVisible: boolean;
};

// Server only: the order of a payment page. Anyone can open such a page, so it returns null for guests
// and for everyone who is not the buyer.
export async function getPaidOrder(id: unknown): Promise<OrderDetails | null> {
  const session = await getSession();
  if (session?.isBanned) redirect("/banned");
  if (!session || typeof id !== "string") return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${await getToken()}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The order could not be loaded (${res.status}).`);
  const order: OrderDetails = (await res.json()).data;
  return order.buyer._id === session.user.id ? order : null;
}

// Server only: the order that the logged-in buyer started for this listing but has not paid yet.
export async function getOpenOrder(listingId: string) {
  const { data } = await apiGetPage<Order>("/orders/mine?status=pending&limit=50");
  return data.find((order) => order.listingId === listingId && secondsToPay(order) > 0);
}

// How long the buyer can still pay. The API keeps an order 5 minutes longer than its payment page, so
// that a payment at the last moment still counts (Q-105).
export function secondsToPay({ status, expiresAt }: Order) {
  if (status !== "pending") return 0;
  return Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000) - 5 * 60);
}
