import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { afterLogin, safeNext } from "@/lib/redirects";
import { getSession } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = safeNext((await searchParams).next);
  const session = await getSession();
  if (session) redirect(afterLogin(session, next));

  return (
    <div className="m-auto w-full max-w-md px-4 py-12">
      <Card>
        <CardHeader className="justify-items-center text-center">
          <Logo />
          <CardTitle>
            <h1 className="mt-4 text-2xl">Welcome back</h1>
          </CardTitle>
          <CardDescription>Log in to buy, sell and follow your orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm next={next} />
        </CardContent>
        <CardFooter className="justify-center gap-1 text-sm">
          New to Bechedaw?
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
