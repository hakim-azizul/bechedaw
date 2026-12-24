import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth-layout";
import { afterLogin, safeNext } from "@/lib/redirects";
import { getSession } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = safeNext((await searchParams).next);
  const session = await getSession();
  if (session) redirect(afterLogin(session, next));

  return (
    <AuthLayout variant="login" title="Welcome back" text="Log in to check your orders, wishlist and listings.">
      <LoginForm next={next} />
    </AuthLayout>
  );
}
