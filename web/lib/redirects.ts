import type { Session } from "@/lib/session";

// Accepts only a path on this site, such as /checkout/123 (NFR-SEC-24).
// Refuses other sites: "https://evil.com", "//evil.com", and tricks with "\" or control characters.
export function safeNext(next: unknown): string | null {
  return typeof next === "string" && /^\/(?![/\\])[^\\\x00-\x1f\x7f]*$/.test(next) ? next : null;
}

// Where a user goes after logging in.
export function afterLogin(user: Pick<Session, "role" | "isBanned">, next: string | null) {
  if (user.isBanned) return "/banned";
  return next ?? `/dashboard/${user.role}`;
}
