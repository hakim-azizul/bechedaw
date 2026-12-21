import Link from "next/link";

// The exchange mark is the same drawing as app/icon.svg (the browser tab icon).
export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 font-heading text-xl font-bold">
      <svg viewBox="0 0 32 32" fill="none" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <path
          d="M8 12h15m-5-5 5 5-5 5M24 20H9m5-5-5 5 5 5"
          className="stroke-background"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        Bechedaw<span className="text-brand-accent-strong">.com</span>
      </span>
    </Link>
  );
}
