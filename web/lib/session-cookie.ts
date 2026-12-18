// True when the browser has a login cookie. It can be expired, so this is only a first filter.
// In production the name starts with "__Secure-".
export function hasSessionCookie(cookies: { getAll(): { name: string }[] }) {
  return cookies.getAll().some(({ name }) => name.endsWith("better-auth.session_token"));
}
