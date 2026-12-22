import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth-layout";
import { afterLogin } from "@/lib/redirects";
import { getSession } from "@/lib/session";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const session = await getSession();
  if (session) redirect(afterLogin(session, null));

  // ?intent=sell only preselects the choice; the server decides the role.
  const intent = (await searchParams).intent === "sell" ? "sell" : "buy";

  return (
    <AuthLayout tab="register" title="Create your account" text="Join the marketplace for pre-owned goods.">
      <RegisterForm defaultIntent={intent} />
    </AuthLayout>
  );
}
