import Link from "next/link";
import { Button } from "@/components/ui/button";

// A row of links that show the same page in another way. The active one is filled.
export function LinkTabs({ label, tabs }: { label: string; tabs: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {tabs.map(({ href, label, active }) => (
        <Button key={href} asChild size="sm" variant={active ? "default" : "outline"}>
          <Link href={href} aria-current={active ? "page" : undefined}>
            {label}
          </Link>
        </Button>
      ))}
    </nav>
  );
}
