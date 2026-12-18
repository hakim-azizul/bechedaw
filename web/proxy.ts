import { NextResponse, type NextRequest } from "next/server";
import { loginPath } from "@/lib/redirects";
import { hasSessionCookie } from "@/lib/session-cookie";

// Runs before private pages: guests go to the login page and come back afterwards.
// Roles and bans are checked by the pages themselves, with fresh data from the database.
export function proxy(request: NextRequest) {
  if (hasSessionCookie(request.cookies)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(loginPath(pathname + search), request.url));
}

export const config = { matcher: ["/dashboard/:path*", "/checkout/:path*"] };
