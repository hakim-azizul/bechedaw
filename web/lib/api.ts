import { loginPath } from "@/lib/redirects";
import type { Session } from "@/lib/session";

// Browser-side API client. Auth requests go through our own domain, because the login cookie
// belongs to it. Every other request goes straight to the API with a short-lived token.

type ErrorDetail = { field: string; code: string; message: string };

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly details: ErrorDetail[] = [],
  ) {
    super(message);
  }
}

// Kept only in memory, never in localStorage, so a script cannot find it in the browser's storage.
// It holds the promise, so parallel requests share one token request.
let token: Promise<string> | null = null;

const LOGIN_REQUIRED = "ERR_LOGIN_REQUIRED";

export async function api<T>(path: string, method = "GET", body?: object): Promise<T> {
  try {
    return await backgroundApi<T>(path, method, body);
  } catch (err) {
    if (err instanceof ApiError && err.code === LOGIN_REQUIRED) {
      const here = window.location.pathname + window.location.search;
      // A full page load on purpose: this code is not a component, so it has no router.
      window.location.assign(loginPath(here));
    }
    throw err;
  }
}

// The same for requests that the user did not ask for: it never sends anyone to the login page.
export async function backgroundApi<T>(path: string, method = "GET", body?: object): Promise<T> {
  const request = async () =>
    send(`${process.env.NEXT_PUBLIC_API_URL}/api${path}`, method, body, {
      Authorization: `Bearer ${await getToken()}`,
    });

  let res = await request();
  if (res.status === 401) {
    token = null; // expired: get a new token and try once more
    res = await request();
  }
  return (await read(res)).data;
}

// For public routes that also know logged-in users. Guests send no token, and neither does someone
// whose login has ended.
export async function publicApi<T>(path: string, isLoggedIn: boolean, method = "GET", body?: object): Promise<T> {
  if (isLoggedIn) {
    try {
      return await backgroundApi<T>(path, method, body);
    } catch (err) {
      if (!(err instanceof ApiError && err.code === LOGIN_REQUIRED)) throw err;
    }
  }
  return (await read(await send(`${process.env.NEXT_PUBLIC_API_URL}/api${path}`, method, body))).data;
}

export async function login(body: { email: string; password: string }) {
  const res = await send("/api/auth/login", "POST", body);
  token = null; // it may belong to another account
  return (await read(res)).data.user as Pick<Session, "role" | "sellerStatus" | "isBanned">;
}

type RegisterInput = { name: string; email: string; password: string } & (
  | { intent: "buy" }
  | { intent: "sell"; businessName: string }
);

// Creates the account and logs it in.
export async function register(body: RegisterInput) {
  const res = await send("/api/auth/register", "POST", body);
  token = null; // it may belong to another account
  return (await read(res)).data as Pick<Session, "role" | "sellerStatus">;
}

export async function logout() {
  const res = await send("/api/auth/logout", "POST");
  if (res.status !== 401) await read(res); // 401 means already logged out, which is fine
  token = null;
}

// The message to show in a toast.
export function errorMessage(err: unknown) {
  return err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
}

function getToken() {
  token ??= fetchToken().catch((err) => {
    token = null;
    throw err;
  });
  return token;
}

async function fetchToken(): Promise<string> {
  const res = await send("/api/auth/token", "GET");
  if (res.status === 401) throw new ApiError("Please log in again.", LOGIN_REQUIRED);
  return (await read(res)).token;
}

function send(url: string, method: string, body?: object, headers?: Record<string, string>) {
  return fetch(url, {
    method,
    headers: { ...headers, ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new ApiError("The server cannot be reached. Please try again.", "ERR_NETWORK");
  });
}

async function read(res: Response) {
  const json = await res.json().catch(() => null);
  if (res.ok && json) return json;
  const error = json?.error;
  throw new ApiError(
    error?.message ?? "Something went wrong. Please try again.",
    error?.code ?? "ERR_UNKNOWN",
    error?.details,
  );
}
