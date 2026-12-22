import { BadgeCheckIcon, ShieldCheckIcon, StarIcon } from "lucide-react";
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

const trustPoints = [
  {
    icon: BadgeCheckIcon,
    title: "Verified sellers",
    text: "An admin approves every seller.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Secure payments",
    text: "Pay by card through Stripe.",
  },
  {
    icon: StarIcon,
    title: "Community reviews",
    text: "Buyers can rate every delivered order.",
  },
];

// Login and register: a forest green brand panel beside a cream form card with Login / Register tabs.
// Below 1024 px the green panel shrinks to a small banner above the form.
export function AuthLayout({
  tab,
  next,
  title,
  text,
  children,
}: {
  tab: "login" | "register";
  next?: string | null;
  title: string;
  text: string;
  children: ReactNode;
}) {
  const query = next ? `?next=${encodeURIComponent(next)}` : "";
  const tabs = [
    { id: "login", label: "Log in", href: `/login${query}` },
    { id: "register", label: "Register", href: "/register" },
  ];

  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <aside className="bg-primary text-primary-foreground">
        {/* From 1024 px the panel's content stays in view (below the 64 px navbar) while a long form scrolls. */}
        <div className="relative overflow-hidden lg:sticky lg:top-16 lg:h-[calc(100svh-4rem)]">
          <div aria-hidden className="absolute inset-0 hidden grid-cols-2 gap-3 p-3 opacity-20 lg:grid">
            {photos.map((src, i) => (
              <div key={src} className={cn("relative overflow-hidden rounded-xl", i % 2 === 1 && "translate-y-10")}>
                <Image src={src} alt="" fill sizes="25vw" className="object-cover grayscale" />
              </div>
            ))}
          </div>
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-linear-to-t from-primary via-primary/80 to-primary/40 lg:block"
          />
          <div className="relative px-4 py-6 sm:px-6 lg:flex lg:h-full lg:flex-col lg:justify-center lg:p-12 xl:p-16">
            <LogoMark isLight className="mb-8 hidden size-14 lg:block" />
            <p className="font-heading text-xl font-semibold lg:max-w-md lg:text-h1">Give good things a second home</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm lg:mt-8 lg:grid lg:gap-5 lg:text-base">
              {trustPoints.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-center gap-2 lg:items-start lg:gap-3">
                  <Icon aria-hidden className="size-4 shrink-0 text-brand-accent lg:mt-0.5 lg:size-5" />
                  <span>
                    <span className="font-medium">{title}</span>
                    <span className="hidden text-primary-foreground/80 lg:block">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <div className="bg-dots flex items-start justify-center bg-muted/60 px-4 py-10 sm:py-14 lg:items-center lg:py-16">
        <div className="w-full max-w-lg rounded-xl border bg-background p-6 shadow-card sm:p-8">
          <nav aria-label="Log in or register" className="grid grid-cols-2 rounded-lg bg-muted p-1 text-sm font-medium">
            {tabs.map(({ id, label, href }) => (
              <Link
                key={id}
                href={href}
                aria-current={tab === id ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-center outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                  tab === id ? "bg-card text-foreground shadow-card" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <h1 className="mt-6 text-h2">{title}</h1>
          <p className="mt-1 text-muted-foreground">{text}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
