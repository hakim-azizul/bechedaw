import { BadgeCheckIcon, CreditCardIcon, ListChecksIcon, SearchIcon, StarIcon, UsersIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us",
  description: "Why Bechedaw.com exists and how it makes buying and selling pre-owned goods safer.",
};

const features = [
  {
    icon: BadgeCheckIcon,
    title: "Verified sellers",
    text: "Our team checks and approves every seller before they can list anything.",
  },
  {
    icon: ListChecksIcon,
    title: "Checked listings",
    text: "We review each listing before it appears on the site.",
  },
  {
    icon: CreditCardIcon,
    title: "Secure payments",
    text: "You pay online through Stripe. We never see or store your card details.",
  },
  {
    icon: StarIcon,
    title: "Honest reviews",
    text: "Only a buyer who received the product can review it, and reviews make up the seller's rating.",
  },
  {
    icon: SearchIcon,
    title: "Easy to search",
    text: "Filter by category, price, condition and location instead of scrolling through group posts.",
  },
  {
    icon: UsersIcon,
    title: "Made for communities",
    text: "Give the things you no longer need a second life with someone in your area.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-12 sm:px-6">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-3xl">About Bechedaw.com</h1>
        <p className="text-lg text-muted-foreground">
          Bechedaw.com is a community marketplace for pre-owned goods. We bring buyers and sellers
          together in one organized, searchable place.
        </p>
        <p>
          Buying second-hand in social media groups is often a gamble. You cannot tell who is selling,
          whether the product is as described, or what happens to your money. We built Bechedaw.com to
          take that worry away.
        </p>
      </div>

      <section className="space-y-6">
        <h2 className="text-2xl">What makes us different</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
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
        </ul>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-secondary p-6">
        <div>
          <h2 className="text-xl">Ready to look around?</h2>
          <p className="mt-1 text-muted-foreground">Find something you need, or ask us a question.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/categories">See categories</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
