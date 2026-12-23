import Link from "next/link";
import { cn } from "@/lib/utils";

// The "b-loop" mark: a lowercase b whose bowl is an arrow going round, back to where it started (an
// item passed on for a second life). `isSmall` draws the version for 32 px and below, with a lighter,
// shorter arrowhead that stays clear at that size; app/icon.svg uses the same drawing. `isLight` draws
// it all in white.
export function LogoMark({ isLight, isSmall, className }: { isLight?: boolean; isSmall?: boolean; className?: string }) {
  const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="1.6 0 32 32" className={cn("size-8 shrink-0", className)} aria-hidden>
      <path
        d="M9.6 3.6V19.4A8 8 0 1 0 22.74 13.27"
        strokeWidth={4.4}
        className={isLight ? "stroke-white" : "stroke-primary"}
        {...line}
      />
      <path
        d={
          isSmall
            ? "M22.74 13.27A8 8 0 0 0 15.13 11.79M18.86 14.12L15.13 11.79L16.78 7.71"
            : "M22.74 13.27A8 8 0 0 0 15.13 11.79M19.77 14.92L15.13 11.79L17.04 6.53"
        }
        strokeWidth={isSmall ? 3.4 : 4.4}
        className={isLight ? "stroke-white" : "stroke-brand-accent-strong"}
        {...line}
      />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-1.5 font-logo text-2xl font-bold tracking-tight text-primary">
      <LogoMark isSmall />
      bechedaw
    </Link>
  );
}
