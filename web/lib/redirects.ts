import type { Session } from "@/lib/session";

// Accepts only a path on this site, such as /checkout/123 (NFR-SEC-24).
// Refuses other sites: "https://evil.com", "//evil.com", and tricks with "\" or control characters.
export function safeNext(next: unknown): string | null {
  return typeof next === "string" && /^\/(?![/\\])[^\\\x00-\x1f\x7f]*$/.test(next) ? next : null;
}

export function loginPath(next: string) {
  return `/login?next=${encodeURIComponent(next)}`;
}

// Where a user goes after logging in.
export function afterLogin(user: Pick<Session, "role" | "isBanned">, next: string | null) {
  if (user.isBanned) return "/banned";
  return next ?? `/dashboard/${user.role}`;
}

// Where "Start Selling" leads (docs/product/home-page-spec.md). Admins get no button.
export function startSellingPath(session: Session | null): string | null {
  if (session?.role === "admin") return null;
  if (session?.role !== "seller") return "/become-seller";
  return session.sellerStatus === "approved" ? "/dashboard/seller/listings/create" : "/dashboard/seller";
}

// An approved seller has these buyer pages inside the seller dashboard.
const sellerVersion: Record<string, string> = {
  "/dashboard/user": "/dashboard/seller",
  "/dashboard/user/orders": "/dashboard/seller/purchases",
  "/dashboard/user/profile": "/dashboard/seller/profile",
  "/dashboard/user/become-seller": "/dashboard/seller",
};

// The routing matrix of docs/product/sitemap-and-pages.md: where a logged-in user is sent when a
// dashboard page is not for them, or null when they may stay. It only decides what the website
// shows; the API checks every request again.
export function dashboardRedirect({ role, sellerStatus, isBanned }: Session, path: string): string | null {
  if (isBanned) return "/banned";

  const area = path.split("/")[2]; // "user", "seller", "admin" or "receipts"
  if (area === "receipts") return null; // for buyers and admins; the API checks whose order it is
  if (role === "admin" || area === "admin") return role === area ? null : "/unauthorized";
  if (role === "user") return area === "user" ? null : "/unauthorized";

  if (sellerStatus === "approved") return sellerVersion[path] ?? null;

  // Pending and rejected sellers get their status page and all buyer pages.
  if (path === "/dashboard/seller") return null;
  return area === "seller" || path === "/dashboard/user/become-seller" ? "/dashboard/seller" : null;
}
