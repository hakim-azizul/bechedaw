import { BadgeCheckIcon, FileTextIcon, TagIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { loginPath } from "@/lib/redirects";
import { getSession } from "@/lib/session";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Become a Seller",
  description: "Sell your pre-owned goods on Bechedaw.com. See how to get approved as a seller.",
  path: "/become-seller",
});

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
    <div className="page-container section-y space-y-16">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-h1">Become a Seller</h1>
        <p className="text-lg text-muted-foreground">
          Sell what you no longer use to buyers across Bangladesh. We check every seller first, so buyers trust what they see here.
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
        <h2 className="text-h2">How it works</h2>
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
