import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cardHover } from "@/components/category-card";
import { CountUp } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// The parts that the overview pages of the three dashboards share.

// Three cards in a row on wide screens, or two when that would leave one card alone.
export function StatGrid({ isPairs, children }: { isPairs?: boolean; children: ReactNode }) {
  return <div className={cn("grid gap-4 sm:grid-cols-2", !isPairs && "xl:grid-cols-3")}>{children}</div>;
}

// One number, which counts up when the card first shows. The whole card is a link to the page with the
// details. `isPrice` shows the number as BDT.
export function StatCard({
  label,
  value,
  isPrice,
  note,
  icon: Icon,
  href,
}: {
  label: string;
  value: number;
  isPrice?: boolean;
  note?: string;
  icon: LucideIcon;
  href: string;
}) {
  return (
    <Link href={href} className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card className={`h-full flex-row items-start justify-between px-5 py-5 ${cardHover}`}>
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="font-heading text-h2 wrap-anywhere">
            <CountUp value={value} isPrice={isPrice} />
          </p>
          {note && <p className="text-sm text-muted-foreground">{note}</p>}
        </div>
        <span className="rounded-full bg-secondary p-2.5 text-secondary-foreground">
          <Icon className="size-5" aria-hidden />
        </span>
      </Card>
    </Link>
  );
}

// A titled list, such as the recent orders, with a link to the full list.
export function OverviewSection({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-h3">{title}</h2>
        <Button asChild variant="link">
          <Link href={href}>
            View all<span className="sr-only">: {title}</span>
          </Link>
        </Button>
      </div>
      {children}
    </section>
  );
}

// Has about the same shape as the page: the stat cards, then the charts, then the lists.
export function OverviewSkeleton({ cards, charts = 0, lists = 0 }: { cards: number; charts?: number; lists?: number }) {
  return (
    <div role="status" aria-label="Loading your overview" className="space-y-6">
      <StatGrid isPairs={cards === 4}>
        {Array.from({ length: cards }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </StatGrid>
      {charts > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: charts }, (_, i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      )}
      {Array.from({ length: lists }, (_, i) => (
        <Skeleton key={i} className="h-72 rounded-xl" />
      ))}
    </div>
  );
}
