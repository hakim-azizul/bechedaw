import { MailIcon, MapPinIcon } from "lucide-react";
import { CONTACT } from "@/components/layout/contact-details";
import { Card, CardContent } from "@/components/ui/card";
import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "./contact-form";
import { IconBadge } from "./icon-badge";
import { QuickHelp } from "./quick-help";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Questions about an order, a listing or selling on Bechedaw.com? Write to our team.",
  path: "/contact",
});

const details = [
  { icon: MailIcon, label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { icon: MapPinIcon, label: "Location", value: CONTACT.location },
];

export default function ContactPage() {
  return (
    <div className="page-container section-y grid gap-8 lg:grid-cols-[2fr_3fr] lg:items-start">
      <div className="space-y-6">
        <div className="space-y-3">
          <h1 className="text-h1">Contact us</h1>
          <p className="max-w-prose text-lg text-muted-foreground">
            A question about an order, a listing or selling on Bechedaw.com? Write to us here.
          </p>
        </div>
        <Card>
          <CardContent className="space-y-6">
            <address className="space-y-4 not-italic">
              {details.map(({ icon, label, value, href }) => (
                <div key={label} className="flex items-center gap-3">
                  <IconBadge icon={icon} />
                  <p className="flex flex-col">
                    <span className="text-sm text-muted-foreground">{label}</span>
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
  );
}
