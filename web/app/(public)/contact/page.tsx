import type { Metadata } from "next";
import { ContactDetails } from "@/components/layout/contact-details";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about buying or selling on Bechedaw.com? Get in touch.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1fr_2fr]">
      <div className="space-y-4">
        <h1 className="text-3xl">Contact us</h1>
        <p className="text-muted-foreground">
          Do you have a question about an order, a listing or selling on Bechedaw.com? Tell us here.
        </p>
        <ContactDetails />
      </div>
      <Card>
        <CardContent>
          <ContactForm />
        </CardContent>
      </Card>
    </div>
  );
}
