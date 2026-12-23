import { MailIcon, MapPinIcon } from "lucide-react";
import type { Metadata } from "next";
import { CONTACT } from "@/components/layout/contact-details";
import { Card, CardContent } from "@/components/ui/card";
import { accents } from "@/lib/accents";
import { cn } from "@/lib/utils";
import { ContactForm } from "./contact-form";
import { QuickHelp } from "./quick-help";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about buying or selling on Bechedaw.com? Get in touch.",
};

const details = [
  { icon: MailIcon, label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}`, accent: accents.teal },
  { icon: MapPinIcon, label: "Location", value: CONTACT.location, accent: accents.coral },
];

export default function ContactPage() {
  return (
    <div className="relative overflow-hidden bg-secondary bg-dots">
      <div className="blob -top-32 -right-40 size-[26rem] bg-mustard-tint" aria-hidden />
      <div className="blob -bottom-40 -left-40 size-[24rem] rotate-45 bg-plum-tint" aria-hidden />
      <div className="relative page-container section-y grid gap-8 lg:grid-cols-[2fr_3fr] lg:items-start">
        <div className="space-y-6">
          <div className="space-y-3">
            <h1 className="text-h1">Contact us</h1>
            <p className="max-w-prose text-lg text-muted-foreground">
              Do you have a question about an order, a listing or selling on Bechedaw.com? Tell us here.
            </p>
          </div>
          <Card>
            <CardContent className="space-y-6">
              <address className="space-y-3 not-italic">
                {details.map(({ icon: Icon, label, value, href, accent }) => (
                  <div key={label} className={cn("flex items-center gap-3 rounded-lg p-3", accent.tint)}>
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-card", accent.ink)}>
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <p className="flex flex-col">
                      <span className={cn("text-sm font-semibold", accent.ink)}>{label}</span>
                      {href ? (
                        <a href={href} className="font-medium underline-offset-4 hover:underline">
                          {value}
                        </a>
                      ) : (
                        <span className="font-medium">{value}</span>
                      )}
                    </p>
                  </div>
                ))}
              </address>
              <QuickHelp />
            </CardContent>
          </Card>
        </div>
        <Card className="lg:mt-4">
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
