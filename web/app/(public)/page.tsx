import {
  ArrowDownIcon,
  BadgeCheckIcon,
  BotIcon,
  ListChecksIcon,
  ShieldCheckIcon,
  StarIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { cardGrid, CategoryCard, CategoryCardSkeleton } from "@/components/category-card";
import { HeroCarousel } from "@/components/hero-carousel";
import { ListingCard, ListingCardSkeleton } from "@/components/listings/listing-card";
import { LoadError } from "@/components/load-error";
import { FadeIn, StaggerItem } from "@/components/motion";
import { ReviewCard } from "@/components/reviews/review-card";
import { SectionHeader } from "@/components/section-header";
import { StartSelling } from "@/components/start-selling";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { accents } from "@/lib/accents";
import { getCategories } from "@/lib/categories";
import { getFeaturedListings } from "@/lib/listings";
import { getTestimonials } from "@/lib/reviews";
import { JsonLd, pageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";

const steps = [
  { title: "Create your account", text: "Sign up free as a buyer or a seller." },
  { title: "List your product or browse listings", text: "Sellers add photos and a price. Buyers search by category, price and area." },
  { title: "Complete a secure transaction", text: "Pay by card on Stripe's secure page. We never see your card number." },
  { title: "Receive your product and leave a review", text: "Mark it delivered, then rate the seller so the next buyer knows who to trust." },
];

// Each benefit has its own accent color. Only the assistant has a tag, because it is the one
// benefit that works differently.
const benefits = [
  { icon: BadgeCheckIcon, title: "Verified Sellers", text: "Our team checks each seller's NID or business document before they can sell.", accent: accents.teal },
  { icon: ListChecksIcon, title: "Moderated Listings", text: "A person on our team reads every listing before buyers can see it.", accent: accents.mustard },
  { icon: ShieldCheckIcon, title: "Secure Payments", text: "Pay by card through Stripe. If something goes wrong, you can ask for a refund.", accent: accents.sage },
  { icon: StarIcon, title: "Community Reviews", text: "Only buyers who received their item can leave a review.", accent: accents.coral },
  {
    icon: BotIcon,
    title: "AI Shopping Assistant",
    text: "Type “a used iPhone under BDT 30,000 in Dhaka” and Bechu finds real listings.",
    accent: accents.plum,
    tag: "AI-powered",
  },
];

const threeColumns = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";
// The section backgrounds take turns, so each section stands apart (design-tokens.md).
const tones = {
  cream: "bg-background",
  white: "bg-card",
  sage: "bg-secondary",
  dark: "bg-primary text-primary-foreground",
};
// The hero appears with CSS instead of Motion, so it shows before the page's JavaScript has loaded. Each
// part fades in a moment after the one above it; with "reduce motion" switched on it only fades.
const reveal = "animate-in fade-in fill-mode-backwards duration-300 motion-safe:slide-in-from-bottom-3";

const title = "Bechedaw.com - Buy and sell pre-owned goods";

export const metadata: Metadata = {
  ...pageMetadata({
    title,
    description:
      "Buy and sell pre-owned goods across Bangladesh. Phones, sofas, books and bikes from checked sellers, with safe card payment.",
    path: "/",
  }),
  title: { absolute: title },
};

// Who runs the site, and how to search it: search engines can show a search box for Browse.
const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/apple-icon.png`,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/listings?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={structuredData} />
      {/* The hero is on the dark green: white heading, light terracotta highlight, cream subtitle. */}
      <section className="bg-primary text-primary-foreground">
        <div className="page-container section-y grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <h1 className={`text-h1 ${reveal}`}>
              Give good things a <span className="text-brand-accent-soft">second home</span>
            </h1>
            <p className={`max-w-prose text-lg text-background ${reveal} animation-delay-75`}>
              Buy and sell pre-owned goods across Bangladesh. Phones, sofas, books and bikes from sellers our team has checked, with safe card payment.
            </p>
            <div className={`flex flex-wrap gap-3 pt-2 ${reveal} animation-delay-150`}>
              <StartSelling />
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white bg-transparent text-white hover:bg-white/10 hover:text-white focus-visible:border-white focus-visible:ring-white/50"
              >
                <Link href="/listings">Explore Listings</Link>
              </Button>
            </div>
            <a
              href="#how-it-works"
              className={`inline-flex items-center gap-1.5 text-sm font-medium text-background hover:underline ${reveal} animation-delay-225`}
            >
              See how it works
              <ArrowDownIcon className="size-4" aria-hidden />
            </a>
          </div>
          <HeroCarousel />
        </div>
      </section>

      <Section tone="cream">
        <SectionHeader
          title="Featured Listings"
          text="Picked by our team from approved sellers."
          link={{ href: "/listings", label: "See all listings" }}
        />
        <Suspense fallback={<Skeletons count={4} grid={cardGrid} Card={ListingCardSkeleton} />}>
          <FeaturedListings />
        </Suspense>
      </Section>

      <Section tone="white" id="how-it-works">
        <SectionHeader
          title="How Bechedaw.com Works"
          text="Four steps, from sign-up to review."
        />
        <ol className="grid gap-10 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, index) => (
            <Step key={step.title} {...step} number={index + 1} isLast={index === steps.length - 1} />
          ))}
        </ol>
      </Section>

      <Section tone="cream">
        <SectionHeader
          title="Popular Categories"
          text="Start with a category, then narrow it down by price and area."
          link={{ href: "/categories", label: "See all categories" }}
        />
        <Suspense fallback={<Skeletons count={6} grid={threeColumns} Card={CategoryCardSkeleton} />}>
          <PopularCategories />
        </Suspense>
      </Section>

      <Section tone="sage">
        <SectionHeader
          title="Why Choose Bechedaw.com?"
          text="Buying from a stranger should not feel like a gamble. This is how we make it safer."
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {benefits.map(({ icon: Icon, title, text, accent, tag }) => (
            <li key={title}>
              <Card className="h-full">
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className={cn("w-fit rounded-full p-3", accent.tint, accent.ink)}>
                      <Icon className="size-6" aria-hidden />
                    </div>
                    {tag && (
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", accent.tint, accent.ink)}>
                        {tag}
                      </span>
                    )}
                  </div>
                  <h3 className="text-h3">{title}</h3>
                  <p className="text-base text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Suspense
        fallback={
          <TestimonialSection>
            <Skeletons count={3} grid={threeColumns} Card={TestimonialSkeleton} />
          </TestimonialSection>
        }
      >
        <Testimonials />
      </Suspense>

      <section className={tones.dark}>
        <FadeIn className="page-container section-y">
          <SectionHeader
            title="Got something you no longer use?"
            text="List it in a few minutes with photos and a price. We check it, and buyers can find it by your area."
            isDark
          >
            <StartSelling />
          </SectionHeader>
        </FadeIn>
      </section>
    </>
  );
}

// One band of the page: a full-width background, with the content in the page container.
function Section({ tone, id, children }: { tone: keyof typeof tones; id?: string; children: ReactNode }) {
  return (
    <div className={tones[tone]}>
      <FadeIn id={id} className={cn("page-container section-y space-y-10", id && "scroll-mt-16")}>
        {children}
      </FadeIn>
    </div>
  );
}

// A numbered step. A line joins it to the next step: down on phones, across from 1024 px.
function Step({ title, text, number, isLast }: (typeof steps)[number] & { number: number; isLast: boolean }) {
  return (
    <li className="relative flex gap-5 lg:flex-col lg:gap-6">
      {!isLast && (
        <span
          className="absolute top-14 -bottom-8 left-6 w-px bg-primary/25 lg:top-6 lg:-right-6 lg:bottom-auto lg:left-16 lg:h-px lg:w-auto"
          aria-hidden
        />
      )}
      <span
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg font-semibold text-primary-foreground"
        aria-hidden
      >
        {number}
      </span>
      <div className="space-y-2 pt-2.5 lg:pt-0">
        <h3 className="text-h3">{title}</h3>
        <p className="max-w-prose text-muted-foreground">{text}</p>
      </div>
    </li>
  );
}

async function FeaturedListings() {
  const listings = await getFeaturedListings().catch(() => null);
  if (!listings) return <LoadError text="We could not load the listings." />;
  if (!listings.length) return <p className="py-12 text-center text-muted-foreground">No listings yet</p>;

  return (
    <div className={cardGrid}>
      {listings.map((listing, index) => (
        <StaggerItem key={listing._id} index={index}>
          <ListingCard listing={listing} />
        </StaggerItem>
      ))}
    </div>
  );
}

async function PopularCategories() {
  const categories = await getCategories({ activeOnly: true }).catch(() => null);
  if (!categories) return <LoadError text="We could not load the categories." />;

  return (
    <div className={threeColumns}>
      {categories.slice(0, 6).map((category, index) => (
        <StaggerItem key={category._id} index={index}>
          <CategoryCard category={category} index={index} />
        </StaggerItem>
      ))}
    </div>
  );
}

// The whole section, title included, is hidden when there are no good reviews.
async function Testimonials() {
  const testimonials = await getTestimonials().catch(() => null);
  if (testimonials?.length === 0) return null;

  return (
    <TestimonialSection>
      {testimonials ? (
        <ul className={threeColumns}>
          {testimonials.map(({ name, ...review }, index) => (
            <li key={index}>
              <ReviewCard {...review}>{name}</ReviewCard>
            </li>
          ))}
        </ul>
      ) : (
        <LoadError text="We could not load the reviews." />
      )}
    </TestimonialSection>
  );
}

function TestimonialSection({ children }: { children: ReactNode }) {
  return (
    <Section tone="white">
      <SectionHeader title="What Our Buyers Say" text="Written by buyers after their item arrived." />
      {children}
    </Section>
  );
}

function TestimonialSkeleton() {
  return <Skeleton className="h-40 rounded-xl" />;
}

function Skeletons({ count, grid, Card }: { count: number; grid: string; Card: () => ReactNode }) {
  return (
    <div className={grid}>
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} />
      ))}
    </div>
  );
}
