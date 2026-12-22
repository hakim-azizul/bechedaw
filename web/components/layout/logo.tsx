import Link from "next/link";
import { cn } from "@/lib/utils";

// The "b-loop" mark: a lowercase b whose bowl is an arrow going round, back to where it started (an
// item passed on for a second life). The same drawing as app/icon.svg. `isLight` draws it all in white.
export function LogoMark({ isLight, className }: { isLight?: boolean; className?: string }) {
  const line = { fill: "none", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="2 0 32 32" className={cn("size-8 shrink-0", className)} aria-hidden>
      <path d="M10 3.5V18.5" className={isLight ? "stroke-white" : "stroke-primary"} {...line} />
      <path
        d="M10 18.5A7.5 7.5 0 1 0 13.2 12.36M14.03 7.62L13.2 12.36L17.93 13.19"
        className={isLight ? "stroke-white" : "stroke-brand-accent-strong"}
        {...line}
      />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-1.5 font-logo text-2xl font-bold tracking-tight">
      <LogoMark />
      bechedaw
    </Link>
  );
}
