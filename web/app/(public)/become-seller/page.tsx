import { BadgeCheckIcon, FileTextIcon, TagIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { loginPath } from "@/lib/redirects";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Become a Seller",
  description: "Sell your pre-owned goods on Bechedaw.com. See how to get approved as a seller.",
};

const FORM = "/dashboard/user/become-seller";

const steps = [
  {
    icon: FileTextIcon,
    title: "1. Apply",
    text: "Create a seller account and upload your NID or another identity document.",
  },
  { icon: BadgeCheckIcon, title: "2. Get approved", text: "Our team checks your application and tells you the result." },
  { icon: TagIcon, title: "3. Start selling", text: "Add photos and a price. Buyers pay online through Stripe." },
];

// For guests only. Everyone else goes to the form, which sends sellers and admins to the right page.
export default async function BecomeSellerInfoPage() {
  if (await getSession()) redirect(FORM);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-12 sm:px-6">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-3xl">Become a Seller</h1>
        <p className="text-lg text-muted-foreground">
          Turn the things you no longer use into money. Buyers trust Bechedaw.com because we check
          every seller first.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/register?intent=sell">Register as a seller</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={loginPath(FORM)}>I already have an account</Link>
          </Button>
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="text-2xl">How it works</h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Card className="h-full">
                <CardContent className="space-y-2">
                  <Icon className="size-6 text-primary" aria-hidden />
                  <CardTitle>
                    <h3>{title}</h3>
                  </CardTitle>
                  <p className="text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
