"use client";

import { BadgeCheckIcon, ShieldCheckIcon, StarIcon, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

// Four seeded category photos, the same Cloudinary images as the home hero.
const photos = [
  "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626244/bechedaw/categories/furniture.jpg",
  "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626243/bechedaw/categories/electronics.jpg",
  "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626248/bechedaw/categories/fashion.jpg",
  "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626246/bechedaw/categories/books.jpg",
];
// Each photo gets its own accent frame and a small tilt.
const frames = ["ring-mustard -rotate-2", "ring-teal rotate-2", "ring-coral rotate-1", "ring-mustard -rotate-1"];

type Variant = "login" | "buy" | "sell";

const banners: Record<
  Variant,
  { title: string; text: string; points?: { icon: LucideIcon; title: string; tone: string }[]; steps?: string[] }
> = {
  login: {
    title: "Give good things a second home",
    text: "Log in to follow your orders, your wishlist and your listings.",
  },
  buy: {
    title: "Find pre-loved treasures",
    text: "Shop verified second-hand deals near you, and pay securely.",
    points: [
      { icon: BadgeCheckIcon, title: "Verified sellers", tone: "bg-mustard-tint text-mustard-ink" },
      { icon: ShieldCheckIcon, title: "Secure payments", tone: "bg-teal-tint text-teal-ink" },
      { icon: StarIcon, title: "Community reviews", tone: "bg-coral-tint text-coral-ink" },
    ],
  },
  sell: {
    title: "Turn your extras into cash",
    text: "List what you no longer need and reach buyers across Bangladesh.",
    steps: ["Create your listing", "Get approved", "Get paid securely"],
  },
};

// Background of the banner and the strip: warm accents for login and buying, terracotta for selling.
const tones: Record<Variant, string> = {
  login: "bg-linear-to-br from-mustard-tint via-hero to-teal-tint text-foreground",
  buy: "bg-linear-to-br from-mustard-tint via-hero to-coral-tint text-foreground",
  sell: "bg-linear-to-br from-brand-accent-strong to-coral-ink text-white",
};

// Login and register (Q-123): a colorful banner beside the form from 1024 px, a short strip above the
// form below that. On register the form slides to the left and the banner to the right when Sell is
// chosen; with "reduce motion" on, they switch at once.
export function AuthLayout({
  variant,
  title,
  text,
  top,
  children,
}: {
  variant: Variant;
  title: string;
  text: string;
  top?: ReactNode;
  children: ReactNode;
}) {
  const shouldReduceMotion = useReducedMotion();
  const transition = { duration: shouldReduceMotion ? 0 : 0.4, ease: "easeInOut" } as const;
  const banner = banners[variant];

  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <motion.aside layout="position" transition={transition} className={cn("hidden lg:block", variant === "sell" && "lg:order-2")}>
        {/* The banner stays in view (below the 64 px navbar) while a long form scrolls. */}
        <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.div
              key={variant}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
              className={cn("absolute inset-0 flex flex-col gap-8 p-12 xl:p-16", tones[variant])}
            >
              <Blobs variant={variant} />
              <LogoMark isLight={variant === "sell"} className="relative size-12" />
              {variant === "sell" ? (
                <div className="relative my-auto">
                  <BannerText title={banner.title} text={banner.text} />
                  <ol className="mt-10 grid gap-4">
                    {banner.steps?.map((step, i) => (
                      <li key={step} className="flex items-center gap-4 rounded-xl bg-coral-ink/50 p-4 text-lg font-medium">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-coral-tint font-heading text-lg text-coral-ink ring-2 ring-coral">
                          {i + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <>
                  <div aria-hidden className="relative grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-4 p-2">
                    {photos.map((src, i) => (
                      <div key={src} className={cn("relative overflow-hidden rounded-2xl shadow-card ring-4", frames[i])}>
                        <Image src={src} alt="" fill sizes="25vw" className="object-cover" />
                      </div>
                    ))}
                  </div>
                  <div className="relative">
                    <BannerText title={banner.title} text={banner.text} />
                    {banner.points && (
                      <ul className="mt-6 flex flex-wrap gap-3">
                        {banner.points.map(({ icon: Icon, title, tone }) => (
                          <li
                            key={title}
                            className="flex items-center gap-2 rounded-full bg-white/80 py-1.5 pr-4 pl-1.5 font-medium shadow-card"
                          >
                            <span className={cn("grid size-8 place-items-center rounded-full", tone)}>
                              <Icon aria-hidden className="size-4" />
                            </span>
                            {title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.aside>

      <motion.div
        layout="position"
        transition={transition}
        className="bg-dots flex items-start justify-center bg-muted/60 sm:px-4 sm:py-14 lg:items-center lg:py-16"
      >
        <div className="w-full max-w-lg bg-background p-6 sm:rounded-xl sm:border sm:p-8 sm:shadow-card">
          <h1 className="text-h2">{title}</h1>
          <p className="mt-1 text-muted-foreground">{text}</p>
          {top && <div className="mt-6">{top}</div>}
          {/* Below 1024 px the banner is this short strip above the form. */}
          <div className={cn("relative mt-6 overflow-hidden rounded-xl p-4 lg:hidden", tones[variant])}>
            <p className="font-heading text-lg font-semibold">{banner.title}</p>
            <p className="mt-1 text-sm">{banner.text}</p>
            <div aria-hidden className="absolute inset-x-0 bottom-0 flex h-1.5">
              <span className={cn("flex-1", variant === "sell" ? "bg-coral" : "bg-mustard")} />
              <span className={cn("flex-1", variant === "sell" ? "bg-coral-tint" : "bg-teal")} />
              <span className={cn("flex-1", variant === "sell" ? "bg-mustard" : "bg-coral")} />
            </div>
          </div>
          <div className="mt-6">{children}</div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {variant === "login" ? "New here?" : "Already have an account?"}{" "}
            <Link
              href={variant === "login" ? "/register" : "/login"}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {variant === "login" ? "Create an account" : "Log in"}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function BannerText({ title, text }: { title: string; text: string }) {
  return (
    <>
      <p className="max-w-md font-heading text-h1">{title}</p>
      <p className="mt-3 max-w-md text-lg">{text}</p>
    </>
  );
}

// Soft decorative circles, like the home hero. On terracotta they are darker, so white text stays above 4.5:1.
function Blobs({ variant }: { variant: Variant }) {
  const blob = "pointer-events-none absolute rounded-full";
  return variant === "sell" ? (
    <>
      <div aria-hidden className={`${blob} -top-24 -right-24 size-72 bg-coral-ink/60`} />
      <div aria-hidden className={`${blob} -bottom-32 -left-20 size-80 bg-black/10`} />
    </>
  ) : (
    <>
      <div aria-hidden className={`${blob} -top-24 -right-20 size-64 bg-mustard/30`} />
      <div aria-hidden className={`${blob} -bottom-28 -left-16 size-64 bg-coral/25`} />
    </>
  );
}
