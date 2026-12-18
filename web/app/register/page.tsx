import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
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
    <AuthCard
      title="Create your account"
      text="Join the marketplace for pre-owned goods."
      footer={
        <>
          Already registered? <Link href="/login">Log in</Link>
        </>
      }
    >
      <RegisterForm defaultIntent={intent} />
    </AuthCard>
  );
}
