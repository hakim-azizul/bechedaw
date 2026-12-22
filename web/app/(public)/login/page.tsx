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
    <AuthLayout tab="login" next={next} title="Welcome back" text="Log in to buy, sell and follow your orders.">
      <LoginForm next={next} />
    </AuthLayout>
  );
}
