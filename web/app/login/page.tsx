import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { afterLogin, safeNext } from "@/lib/redirects";
import { getSession } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = safeNext((await searchParams).next);
  const session = await getSession();
  if (session) redirect(afterLogin(session, next));

  return (
    <AuthCard
      title="Welcome back"
      text="Log in to buy, sell and follow your orders."
      footer={
        <>
          New to Bechedaw? <Link href="/register">Create an account</Link>
        </>
      }
    >
      <LoginForm next={next} />
    </AuthCard>
  );
}
