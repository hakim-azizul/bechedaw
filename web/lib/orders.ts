import { redirect } from "next/navigation";
import { apiGetPage, getToken } from "@/lib/server-api";
import { getSession } from "@/lib/session";

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// Only admins get the email, and only in the details of an order.
type Person = { _id: string; name: string; email?: string };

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
  deliveredBy: "buyer" | "seller" | null;
  deliveredAt: string | null;
  refundRequest?: {
    status: "pending" | "approved" | "rejected";
    reason: string;
    requestedAt: string;
    adminNote: string | null;
    refundError?: string | null; // only in the details, and only for admins
  };
  createdAt: string;
  buyer: Person;
  seller: Person;
  isReviewed: boolean;
};

export type OrderDetails = Order & {
  timeline: { status: OrderStatus; at: string; byRole: "buyer" | "seller" | "admin" | "system"; note: string }[];
  isListingVisible: boolean;
  blockedUntil?: string | null; // only after leaving the payment; see blockedText
};

// One attempt to pay for an order.
export type Payment = {
  _id: string;
  orderId: string;
  transactionId: string;
  title: string;
  amount: number;
  method: "stripe";
  status: "pending" | "paid" | "failed" | "refunded";
  createdAt: string;
  buyer: Person;
  seller: Person;
};

// A refund that Stripe did not accept. An admin can try it again.
export type FailedRefund = {
  paymentId: string;
  orderId: string;
  amount: number;
  refundError: string;
  source: "auto-refund" | "duplicate-payment" | "refund-request";
  createdAt: string;
};

export type Receipt = {
  orderId: string;
  transactionId: string;
  amount: number;
  paidAt: string;
  title: string;
  sellerName: string;
  buyerContact: { name: string; phone: string };
  shippingAddress: string;
};

// Server only: the receipt of an order, for its buyer or an admin. Returns null for everyone else.
export async function getReceipt(orderId: string): Promise<Receipt | "not-paid" | null> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${encodeURIComponent(orderId)}/receipt`, {
    headers: { Authorization: `Bearer ${await getToken()}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (res.status === 409) return "not-paid";
  if (!res.ok) throw new Error(`The receipt could not be loaded (${res.status}).`);
  return (await res.json()).data;
}

// Server only: one order of the logged-in buyer. Returns null for guests, who can open the payment pages,
// and for everyone who is not the buyer. With `hasLeft` it also tells the API that the buyer came back
// from Stripe without paying, which shortens the reservation (Q-107). Reloading the page is harmless.
export async function getMyOrder(id: unknown, hasLeft = false): Promise<OrderDetails | null> {
  const session = await getSession();
  if (session?.isBanned) redirect("/banned");
  if (!session || typeof id !== "string") return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${encodeURIComponent(id)}${hasLeft ? "/leave-payment" : ""}`, {
    method: hasLeft ? "POST" : "GET",
    headers: { Authorization: `Bearer ${await getToken()}` },
    cache: "no-store",
  });
  if (res.status === 404 || res.status === 403) return null; // 403: an admin, who cannot have an order
  if (!res.ok) throw new Error(`The order could not be loaded (${res.status}).`);
  const order: OrderDetails = (await res.json()).data;
  return order.buyer._id === session.user.id ? order : null;
}

// Server only: the order that the logged-in buyer started for this listing but has not paid yet.
export async function getOpenOrder(listingId: string) {
  const { data } = await apiGetPage<Order>("/orders/mine?status=pending&limit=50");
  return data.find((order) => order.listingId === listingId && secondsToPay(order) > 0);
}

// How long the item is still reserved for the buyer.
export function secondsToPay({ status, expiresAt }: Order) {
  if (status !== "pending") return 0;
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000));
}

// Explains why a buyer cannot order an item for a while (Q-107).
export function blockedText(blockedUntil: string) {
  const minutes = Math.max(1, Math.ceil((new Date(blockedUntil).getTime() - Date.now()) / 60_000));
  return `You cancelled the payment for this item 3 times. You can order it again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}
