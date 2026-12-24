import { redirect } from "next/navigation";
import { afterLogin } from "@/lib/redirects";
import { getSession } from "@/lib/session";
import { pageMetadata } from "@/lib/seo";
import { RegisterForm } from "./register-form";

export const metadata = pageMetadata({
  title: "Register",
  description: "Create a free Bechedaw.com account to buy pre-owned goods from checked sellers or to sell your own.",
  path: "/register",
});

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const session = await getSession();
  if (session) redirect(afterLogin(session, null));

  // ?intent=sell only preselects the choice; the server decides the role.
  const intent = (await searchParams).intent === "sell" ? "sell" : "buy";

  return <RegisterForm defaultIntent={intent} />;
}
