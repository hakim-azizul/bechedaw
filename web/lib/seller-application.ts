import { getToken } from "@/lib/server-api";

export type SellerApplication = {
  _id: string;
  status: "pending" | "approved" | "rejected";
  businessName: string;
  businessDescription: string | null;
  nidOrDocument: string | null;
  rejectionReason: string | null;
  createdAt: string;
};

// Server only: the newest application of the logged-in user, or null when they never applied.
export async function getMyApplication(): Promise<SellerApplication | null> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/seller-applications/me`, {
    headers: { Authorization: `Bearer ${await getToken()}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The seller application could not be loaded (${res.status}).`);
  return (await res.json()).data;
}
