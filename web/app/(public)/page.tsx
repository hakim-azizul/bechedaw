import {
  ArrowDownIcon,
  BadgeCheckIcon,
  BotIcon,
  CreditCardIcon,
  ListChecksIcon,
  PackageCheckIcon,
  ShieldCheckIcon,
  StarIcon,
  TagIcon,
  UserPlusIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { cardGrid, cardHover, CategoryCard, CategoryCardSkeleton } from "@/components/category-card";
import { ListingCard, ListingCardSkeleton } from "@/components/listings/listing-card";
import { LoadError } from "@/components/load-error";
import { FadeIn, StaggerItem } from "@/components/motion";
import { ReviewCard } from "@/components/reviews/review-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/categories";
import { getFeaturedListings } from "@/lib/listings";
import { startSellingPath } from "@/lib/redirects";
import { getTestimonials } from "@/lib/reviews";
import { getSession } from "@/lib/session";

const steps = [
  { icon: UserPlusIcon, title: "Create your account", text: "Join as a buyer or a seller. It is free." },
  { icon: TagIcon, title: "List your product or browse listings", text: "Add photos and a price, or search for what you need." },
  { icon: CreditCardIcon, title: "Complete a secure transaction", text: "Pay safely online with your card through Stripe." },
  { icon: PackageCheckIcon, title: "Receive your product and leave a review", text: "Tell others how it went and help good sellers stand out." },
];

const benefits = [
  { icon: BadgeCheckIcon, title: "Verified Sellers", text: "Our team approves every seller first." },
  { icon: ListChecksIcon, title: "Moderated Listings", text: "We check each listing before it goes live." },
  { icon: ShieldCheckIcon, title: "Secure Payments", text: "Stripe handles your card details, not us." },
  { icon: StarIcon, title: "Community Reviews", text: "Only real buyers can review a seller." },
  { icon: BotIcon, title: "AI Shopping Assistant", text: "Describe what you want and get real listings." },
];

const container = "mx-auto w-full max-w-7xl px-4 sm:px-6";
const section = `${container} space-y-8 py-12 lg:py-16`;
const threeColumns = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";
// The hero appears with CSS instead of Motion, so it shows before the page's JavaScript has loaded. Each
// part fades in a moment after the one above it; with "reduce motion" switched on it only fades.
const reveal = "animate-in fade-in fill-mode-backwards duration-300 motion-safe:slide-in-from-bottom-3";

export default function HomePage() {
  return (
    <>
      <section className="border-b bg-secondary">
        <div className={`${container} grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20`}>
          <div className="space-y-6">
            <h1 className={`text-4xl leading-tight ${reveal}`}>Give good things a second home</h1>
            <p className={`max-w-xl text-lg text-muted-foreground ${reveal} animation-delay-75`}>
              Bechedaw.com is the marketplace for pre-owned goods. Buy from verified sellers, sell what
              you no longer need, and pay securely online.
            </p>
            <div className={`flex flex-wrap gap-3 ${reveal} animation-delay-150`}>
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
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border">
            <Image
              src="/hero.jpg"
              alt="A bright second-hand shop filled with furniture, clothes and lamps"
              fill
              preload
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
              className="object-cover duration-400 motion-safe:animate-in motion-safe:zoom-in-105"
            />
          </div>
        </div>
      </section>

      <FadeIn className={section}>
        <SectionTitle title="Featured Listings" link={{ href: "/listings", label: "All listings" }} />
        <Suspense fallback={<Skeletons count={4} grid={cardGrid} Card={ListingCardSkeleton} />}>
          <FeaturedListings />
        </Suspense>
      </FadeIn>

      <FadeIn id="how-it-works" className={`${section} scroll-mt-16`}>
        <SectionTitle title="How Bechedaw.com Works" />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <InfoCard key={step.title} {...step} title={`${index + 1}. ${step.title}`} />
          ))}
        </ol>
      </FadeIn>

      <FadeIn className={section}>
        <SectionTitle title="Popular Categories" link={{ href: "/categories", label: "All categories" }} />
        <Suspense fallback={<Skeletons count={6} grid={threeColumns} Card={CategoryCardSkeleton} />}>
          <PopularCategories />
        </Suspense>
      </FadeIn>

      <FadeIn className={section}>
        <SectionTitle title="Why Choose Bechedaw.com?" />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {benefits.map((benefit) => (
            <InfoCard key={benefit.title} {...benefit} />
          ))}
        </ul>
      </FadeIn>

      <Suspense
        fallback={
          <TestimonialSection>
            <Skeletons count={3} grid={threeColumns} Card={TestimonialSkeleton} />
          </TestimonialSection>
        }
      >
        <Testimonials />
      </Suspense>

      <FadeIn className={section}>
        <div className="flex flex-col items-center gap-5 rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground">
          <h2 className="text-3xl">Have something you no longer use?</h2>
          <p className="max-w-xl text-primary-foreground/85">
            Turn it into money and make someone else happy. Adding a listing takes only a few minutes.
          </p>
          <StartSelling />
        </div>
      </FadeIn>
    </>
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
          <CategoryCard category={category} />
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
    <FadeIn className={section}>
      <SectionTitle title="What Our Buyers Say" />
      {children}
    </FadeIn>
  );
}

function TestimonialSkeleton() {
  return <Skeleton className="h-40 rounded-xl" />;
}

function SectionTitle({ title, link }: { title: string; link?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-3xl">{title}</h2>
      {link && (
        <Button asChild variant="link" className="px-0">
          <Link href={link.href}>{link.label}</Link>
        </Button>
      )}
    </div>
  );
}

function InfoCard({ icon: Icon, title, text }: (typeof steps)[number]) {
  return (
    <li>
      <Card className={`h-full ${cardHover}`}>
        <CardContent className="space-y-3">
          <div className="w-fit rounded-full bg-secondary p-3 text-primary">
            <Icon className="size-6" aria-hidden />
          </div>
          <CardTitle>
            <h3>{title}</h3>
          </CardTitle>
          <p className="text-muted-foreground">{text}</p>
        </CardContent>
      </Card>
    </li>
  );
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
