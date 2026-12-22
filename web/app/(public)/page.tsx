import {
  ArrowDownIcon,
  BadgeCheckIcon,
  BotIcon,
  ListChecksIcon,
  ShieldCheckIcon,
  StarIcon,
} from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { cardGrid, CategoryCard, CategoryCardSkeleton } from "@/components/category-card";
import { HeroCarousel } from "@/components/hero-carousel";
import { ListingCard, ListingCardSkeleton } from "@/components/listings/listing-card";
import { LoadError } from "@/components/load-error";
import { FadeIn, StaggerItem } from "@/components/motion";
import { ReviewCard } from "@/components/reviews/review-card";
import { SectionHeader } from "@/components/section-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { accents } from "@/lib/accents";
import { getCategories } from "@/lib/categories";
import { getFeaturedListings } from "@/lib/listings";
import { startSellingPath } from "@/lib/redirects";
import { getTestimonials } from "@/lib/reviews";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const steps = [
  { title: "Create your account", text: "Join as a buyer or a seller. It is free." },
  { title: "List your product or browse listings", text: "Add photos and a price, or search for what you need." },
  { title: "Complete a secure transaction", text: "Pay safely online with your card through Stripe." },
  { title: "Receive your product and leave a review", text: "Tell others how it went and help good sellers stand out." },
];

// Each benefit has its own accent color (Q-122). Only the assistant has a tag, because it is the one
// benefit that works differently.
const benefits = [
  { icon: BadgeCheckIcon, title: "Verified Sellers", text: "Our team approves every seller first.", accent: accents.teal },
  { icon: ListChecksIcon, title: "Moderated Listings", text: "We check each listing before it goes live.", accent: accents.mustard },
  { icon: ShieldCheckIcon, title: "Secure Payments", text: "Stripe handles your card details, not us.", accent: accents.sage },
  { icon: StarIcon, title: "Community Reviews", text: "Only real buyers can review a seller.", accent: accents.coral },
  {
    icon: BotIcon,
    title: "AI Shopping Assistant",
    text: "Describe what you want and get real listings.",
    accent: accents.plum,
    tag: "AI-powered",
  },
];

const threeColumns = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";
// The section backgrounds take turns, so each section stands apart (design-tokens.md).
const tones = {
  cream: "bg-background",
  white: "bg-card",
  sage: "bg-secondary bg-dots",
  dark: "bg-primary text-primary-foreground",
};
// The hero appears with CSS instead of Motion, so it shows before the page's JavaScript has loaded. Each
// part fades in a moment after the one above it; with "reduce motion" switched on it only fades.
const reveal = "animate-in fade-in fill-mode-backwards duration-300 motion-safe:slide-in-from-bottom-3";
// A soft, rounded shape behind a band. Decoration only.
const blob = "pointer-events-none absolute rounded-[42%_58%_63%_37%/41%_44%_56%_59%]";

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b bg-hero">
        <div className={`${blob} -top-32 -left-40 size-[26rem] bg-mustard-tint`} aria-hidden />
        <div className={`${blob} top-1/3 left-[38%] size-40 rotate-12 bg-coral-tint`} aria-hidden />
        <div className={`${blob} -right-40 -bottom-48 size-[30rem] rotate-45 bg-teal-tint`} aria-hidden />
        <div className="relative page-container section-y grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <h1 className={`text-h1 ${reveal}`}>Give good things a second home</h1>
            <p className={`max-w-prose text-lg text-muted-foreground ${reveal} animation-delay-75`}>
              Bechedaw.com is the marketplace for pre-owned goods. Buy from verified sellers, sell what
              you no longer need, and pay securely online.
            </p>
            <div className={`flex flex-wrap gap-3 pt-2 ${reveal} animation-delay-150`}>
              <StartSelling />
              <Button asChild size="lg" variant="outline">
                <Link href="/listings">Explore Listings</Link>
              </Button>
            </div>
            <a
              href="#how-it-works"
              className={`inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline ${reveal} animation-delay-225`}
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
          text="Hand-checked items from verified sellers, newest first."
          link={{ href: "/listings", label: "All listings" }}
        />
        <Suspense fallback={<Skeletons count={4} grid={cardGrid} Card={ListingCardSkeleton} />}>
          <FeaturedListings />
        </Suspense>
      </Section>

      <Section tone="white" id="how-it-works">
        <SectionHeader
          title="How Bechedaw.com Works"
          text="From sign-up to review in four simple steps."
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
          text="Find what you need faster by starting from a category."
          link={{ href: "/categories", label: "All categories" }}
        />
        <Suspense fallback={<Skeletons count={6} grid={threeColumns} Card={CategoryCardSkeleton} />}>
          <PopularCategories />
        </Suspense>
      </Section>

      <Section tone="sage">
        <SectionHeader
          title="Why Choose Bechedaw.com?"
          text="A marketplace built on trust, for buyers and sellers alike."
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
                  <p className="text-muted-foreground">{text}</p>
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

      <section className={`relative overflow-hidden ${tones.dark}`}>
        <div className={`${blob} -top-40 -right-24 size-[28rem] bg-primary-foreground/5`} aria-hidden />
        <FadeIn className="relative page-container section-y">
          <SectionHeader
            title="Have something you no longer use?"
            text="Turn it into money and make someone else happy. Adding a listing takes only a few minutes."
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

// The first render links to /become-seller, which is right for guests and buyers. Once the visitor is
// known, sellers get their own page, and for admins the button disappears.
function StartSelling() {
  return (
    <Suspense fallback={<StartSellingButton href="/become-seller" />}>
      <StartSellingForVisitor />
    </Suspense>
  );
}

async function StartSellingForVisitor() {
  const href = startSellingPath(await getSession().catch(() => null));
  return href && <StartSellingButton href={href} />;
}

function StartSellingButton({ href }: { href: string }) {
  return (
    <Button asChild size="lg" variant="accent">
      <Link href={href}>Start Selling</Link>
    </Button>
  );
}

async function FeaturedListings() {
  const listings = await getFeaturedListings().catch(() => null);
  if (!listings) return <LoadError text="The listings could not be loaded." />;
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
  if (!categories) return <LoadError text="The categories could not be loaded." />;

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

// The whole section, title included, is hidden when there are no good reviews (Q-20).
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
        <LoadError text="The reviews could not be loaded." />
      )}
    </TestimonialSection>
  );
}

function TestimonialSection({ children }: { children: ReactNode }) {
  return (
    <Section tone="white">
      <SectionHeader title="What Our Buyers Say" text="Real reviews from buyers after their order arrived." />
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
