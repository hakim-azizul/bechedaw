import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The one header of every page section: a small eyebrow label, the heading and a subtitle, always left
// aligned (design-tokens.md). `as="h1"` makes it the page title. `isDark` is for the dark green band.
export function SectionHeader({
  eyebrow,
  title,
  text,
  link,
  as: Heading = "h2",
  isDark,
  children,
}: {
  eyebrow?: string;
  title: string;
  text?: ReactNode;
  link?: { href: string; label: string };
  as?: "h1" | "h2";
  isDark?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl space-y-3">
        {eyebrow && (
          <p
            className={cn(
              "flex items-center gap-2 text-eyebrow uppercase",
              isDark ? "text-primary-foreground/85" : "text-primary",
            )}
          >
            <span className="h-0.5 w-6 rounded-full bg-brand-accent" aria-hidden />
            {eyebrow}
          </p>
        )}
        <Heading className={Heading === "h1" ? "text-h1" : "text-h2"}>{title}</Heading>
        {text && (
          <p className={cn("max-w-prose text-lg", isDark ? "text-primary-foreground/85" : "text-muted-foreground")}>
            {text}
          </p>
        )}
      </div>
      {link && (
        <Button asChild variant="link" className="h-auto px-0">
          <Link href={link.href}>
            {link.label}
            <ArrowRightIcon aria-hidden />
          </Link>
        </Button>
      )}
      {children}
    </div>
  );
}

// The top band of a public page such as Browse: the same header as the page's h1, on the light sage tint.
export function PageHeader(props: Omit<Parameters<typeof SectionHeader>[0], "as" | "isDark">) {
  return (
    <div className="border-b bg-secondary bg-dots">
      <div className="page-container py-12 lg:py-16">
        <SectionHeader {...props} as="h1" />
      </div>
    </div>
  );
}
