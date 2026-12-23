import {
  BadgeCheckIcon,
  CheckIcon,
  CreditCardIcon,
  LayoutGridIcon,
  ListChecksIcon,
  PackageIcon,
  SearchIcon,
  StarIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cache, Suspense } from "react";
import { cardHover } from "@/components/category-card";
import { CountUp, FadeIn, StaggerItem } from "@/components/motion";
import { SectionHeader } from "@/components/section-header";
import { StartSelling } from "@/components/start-selling";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { accents, categoryAccents } from "@/lib/accents";
import { getCategories } from "@/lib/categories";
import { searchListings } from "@/lib/listings";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us",
  description: "Why Bechedaw.com exists and how it makes buying and selling pre-owned goods safer.",
};

// The newest approved listings, shared by the photo collage and the stats strip within one request.
const getLatest = cache(() => searchListings({}));

const before = [
  "You cannot tell who is really selling.",
  "Photos can hide flaws, and nobody checks the post.",
  "Cash in hand, and no way back if it goes wrong.",
  "Good deals get lost in an endless feed.",
];

const after = [
  "Our team approves every seller first.",
  "Each listing is reviewed before it goes live.",
  "You pay by card through Stripe and can ask for a refund.",
  "Search and filter by category, price, condition and place.",
];

const features = [
  { icon: BadgeCheckIcon, title: "Verified sellers", text: "Our team checks and approves every seller before they can list anything." },
  { icon: ListChecksIcon, title: "Checked listings", text: "We review each listing before it appears on the site." },
  { icon: CreditCardIcon, title: "Secure payments", text: "You pay online through Stripe. We never see or store your card details." },
  { icon: StarIcon, title: "Honest reviews", text: "Only a buyer who received the product can review it, and reviews make up the seller's rating." },
  { icon: SearchIcon, title: "Easy to search", text: "Filter by category, price, condition and location instead of scrolling through group posts." },
  { icon: UsersIcon, title: "Made for communities", text: "Give the things you no longer need a second life with someone in your area." },
];

// Each collage tile has its own tint and tilt, and the right column sits lower, so the photos look
// pinned up by hand.
const tiles = [
  { accent: accents.mustard, className: "-rotate-2" },
  { accent: accents.teal, className: "translate-y-6 rotate-2" },
  { accent: accents.coral, className: "rotate-1" },
  { accent: accents.plum, className: "translate-y-6 -rotate-2" },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b bg-hero">
        <div className="blob -top-32 -left-40 size-[26rem] bg-mustard-tint" aria-hidden />
        <div className="blob -right-40 -bottom-48 size-[30rem] rotate-45 bg-teal-tint" aria-hidden />
        <div className="relative page-container section-y grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-5">
            <h1 className="text-h1">About Bechedaw.com</h1>
            <p className="max-w-prose text-lg text-muted-foreground">
              Bechedaw.com is a community marketplace for pre-owned goods. We bring buyers and sellers together
              in one organized, searchable place, so good things find a second home.
            </p>
            <Button asChild size="lg" variant="outline">
              <Link href="/listings">See what is for sale</Link>
            </Button>
          </div>
          <Suspense fallback={<Collage />}>
            <ListingCollage />
          </Suspense>
        </div>
      </section>

      <div className="bg-card">
        <FadeIn className="page-container section-y space-y-10">
          <SectionHeader
            title="Our story"
            text="Buying second-hand in social media groups is often a gamble. We built Bechedaw.com to take that worry away."
          />
          <div className="grid gap-6 md:grid-cols-2">
            <StoryCard title="Before: social media groups" items={before} isBefore />
            <StoryCard title="Now: Bechedaw.com" items={after} />
          </div>
        </FadeIn>
      </div>

      <FadeIn className="page-container section-y space-y-10">
        <SectionHeader title="What makes us different" text="Everything we do is about trust between strangers." />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }, index) => {
            const accent = categoryAccents[index % categoryAccents.length];
            return (
              <li key={title} className="grid">
                <StaggerItem index={index}>
                  <Card className={cardHover}>
                    <CardContent className="space-y-3">
                      <div className={cn("w-fit rounded-full p-3", accent.tint, accent.ink)}>
                        <Icon className="size-6" aria-hidden />
                      </div>
                      <h3 className="text-h3">{title}</h3>
                      <p className="text-muted-foreground">{text}</p>
                    </CardContent>
                  </Card>
                </StaggerItem>
              </li>
            );
          })}
        </ul>
      </FadeIn>

      <Suspense>
        <Stats />
      </Suspense>

      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="blob -top-40 -right-24 size-[28rem] bg-primary-foreground/5" aria-hidden />
        <FadeIn className="relative page-container section-y">
          <SectionHeader
            title="Ready to look around?"
            text="Find something you need, or give the things you no longer use a second life."
            isDark
          >
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link href="/listings">Explore Listings</Link>
              </Button>
              <StartSelling />
            </div>
          </SectionHeader>
        </FadeIn>
      </section>
    </>
  );
}

function StoryCard({ title, items, isBefore }: { title: string; items: string[]; isBefore?: boolean }) {
  const accent = isBefore ? accents.coral : accents.teal;
  const Icon = isBefore ? XIcon : CheckIcon;
  return (
    <div className={cn("space-y-4 rounded-xl border-l-4 p-6", accent.tint, accent.base)}>
      <h3 className={cn("text-h3", accent.ink)}>{title}</h3>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-card", accent.ink)}>
              <Icon className="size-4" aria-hidden />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Real photos of the newest listings. Without them (still loading, or the API failed) the tiles stay as
// colored shapes.
async function ListingCollage() {
  const latest = await getLatest().catch(() => null);
  const photos = (latest?.data ?? [])
    .filter((listing) => listing.images.length)
    .slice(0, tiles.length)
    .map((listing) => ({ src: listing.images[0], alt: listing.title }));
  return <Collage photos={photos} />;
}

function Collage({ photos = [] }: { photos?: { src: string; alt: string }[] }) {
  return (
    <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-4 pb-6 lg:max-w-lg">
      {tiles.map(({ accent, className }, index) => (
        <div
          key={index}
          className={cn("relative aspect-square overflow-hidden rounded-2xl border-4 border-card shadow-lg", accent.tint, className)}
        >
          {photos[index] && (
            <Image
              src={photos[index].src}
              alt={photos[index].alt}
              fill
              preload={index === 0}
              sizes="(min-width: 1024px) 300px, 50vw"
              className="object-cover duration-400 motion-safe:animate-in motion-safe:zoom-in-105"
            />
          )}
        </div>
      ))}
    </div>
  );
}

// Live numbers from the public API only. The strip is left out when they cannot be loaded.
async function Stats() {
  const [latest, categories] = await Promise.all([
    getLatest().catch(() => null),
    getCategories({ activeOnly: true }).catch(() => null),
  ]);
  if (!latest || !categories) return null;

  const stats = [
    { icon: PackageIcon, value: latest.meta.total, label: "Approved listings for sale", accent: accents.mustard },
    { icon: LayoutGridIcon, value: categories.length, label: "Categories to browse", accent: accents.teal },
  ];

  return (
    <div className="border-y bg-secondary bg-dots">
      <FadeIn className="page-container py-12 lg:py-16">
        <h2 className="sr-only">Bechedaw.com in numbers</h2>
        <ul className="grid gap-6 sm:grid-cols-2">
          {stats.map(({ icon: Icon, value, label, accent }) => (
            <li key={label} className="flex items-center gap-4 rounded-xl bg-card p-6 shadow-card">
              <div className={cn("rounded-full p-3", accent.tint, accent.ink)}>
                <Icon className="size-7" aria-hidden />
              </div>
              <p className="flex flex-col">
                <span className="font-heading text-4xl font-semibold text-primary">
                  <CountUp value={value} />
                </span>
                <span className="text-muted-foreground">{label}</span>
              </p>
            </li>
          ))}
        </ul>
      </FadeIn>
    </div>
  );
}

