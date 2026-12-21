import type { ReactNode } from "react";
import { Appear } from "@/components/motion";
import { Card } from "@/components/ui/card";
import type { PopularCategory, Trend } from "@/lib/analytics";
import { cn } from "@/lib/utils";

// Charts drawn on the server with plain HTML and SVG. The API calculates every number; the only math
// here turns a number into a height, a width or an angle. Bars, lines and rings grow in (Appear) the
// first time they scroll into view.

export function ChartGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 lg:grid-cols-2">{children}</div>;
}

function ChartCard({ title, text, empty, children }: { title: string; text: string; empty: string | false; children: ReactNode }) {
  return (
    <Card className="px-4">
      <div>
        <h2 className="text-base">{title}</h2>
        <p className="text-muted-foreground">{text}</p>
      </div>
      {empty ? (
        <p className="flex min-h-48 flex-1 items-center justify-center text-center text-muted-foreground">{empty}</p>
      ) : (
        children
      )}
    </Card>
  );
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

// "2026-12" becomes "Dec", or "Dec 2026" with the year.
function monthName(month: string, year?: "numeric") {
  return new Date(`${month}-01`).toLocaleDateString("en-US", { month: "short", year, timeZone: "UTC" });
}

// The top of the scale: the next round number, always even so that the middle is a whole number too.
function scaleTop(highest: number) {
  const power = 10 ** Math.floor(Math.log10(highest));
  return [2, 4, 6, 8, 10].map((step) => step * power).find((top) => top >= highest)!;
}

// One value per month, as a line or as bars. `name` is the field of the value in the API's answer.
export function TrendChart<Name extends string>({
  title,
  text,
  empty,
  trend,
  name,
  format = String,
  bars = false,
}: {
  title: string;
  text: string;
  empty: string;
  trend: Trend<Name>;
  name: Name;
  format?: (value: number) => string;
  bars?: boolean;
}) {
  const points = trend.map((row) => ({ month: row.month, value: row[name] as number }));
  const highest = Math.max(...points.map(({ value }) => value));
  const top = highest && scaleTop(highest);
  const percent = (value: number) => (value / top) * 100;

  return (
    <ChartCard title={title} text={text} empty={!highest && empty}>
      {/* Hidden from screen readers, which get the table below. */}
      <div aria-hidden className="mt-6 flex gap-2 text-xs text-muted-foreground">
        <div className="-my-2 flex h-52 flex-col justify-between text-right">
          {[top, top / 2, 0].map((tick) => (
            <span key={tick}>{compact.format(tick)}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-48">
            <div className="absolute inset-0 flex flex-col justify-between">
              {[1, 2, 3].map((line) => (
                <div key={line} className="border-t" />
              ))}
            </div>
            {!bars && (
              <Appear from={{ opacity: 0, scaleY: 0 }} className="absolute inset-0 origin-bottom">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                  <polyline
                    points={points.map(({ value }, i) => `${((i + 0.5) / points.length) * 100},${100 - percent(value)}`).join(" ")}
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="fill-none stroke-primary stroke-2"
                  />
                </svg>
              </Appear>
            )}
            {/* One column per month. Pointing anywhere in it shows the exact value. */}
            <div className="absolute inset-0 flex">
              {points.map(({ month, value }, i) => (
                <div key={month} className="group relative flex flex-1 items-end justify-center hover:bg-foreground/5">
                  {bars ? (
                    <Appear
                      from={{ scaleY: 0 }}
                      delay={i * 0.02}
                      className="w-3/5 max-w-6 origin-bottom rounded-t-sm bg-primary"
                      style={{ height: `${percent(value)}%` }}
                    />
                  ) : (
                    <div
                      className="absolute size-2.5 translate-y-1/2 rounded-full bg-primary opacity-0 ring-2 ring-card group-hover:opacity-100"
                      style={{ bottom: `${percent(value)}%` }}
                    />
                  )}
                  <p
                    className={cn(
                      "pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-md bg-foreground px-2 py-1 whitespace-nowrap text-background group-hover:block",
                      i < 3 && "left-0",
                      i >= points.length - 3 && "right-0",
                    )}
                  >
                    {monthName(month, "numeric")}: <strong>{format(value)}</strong>
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex">
            {points.map(({ month }, i) => (
              // Every second name on smaller screens, where twelve do not fit.
              <span key={month} className={cn("flex-1 text-center", i % 2 === 0 && "invisible xl:visible")}>
                {monthName(month)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details>
        <summary className="w-fit cursor-pointer text-muted-foreground">
          Show the numbers<span className="sr-only">: {title}</span>
        </summary>
        <table className="mt-2 w-full">
          <caption className="sr-only">{title}</caption>
          <tbody>
            {points.map(({ month, value }) => (
              <tr key={month} className="border-t">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {monthName(month, "numeric")}
                </th>
                <td className="py-1.5 text-right tabular-nums">{format(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </ChartCard>
  );
}

// How many listings are active, pending and sold.
export function ListingStatusChart({ active, pending, sold }: { active: number; pending: number; sold: number }) {
  const sum = active + pending + sold;
  const slices = [
    { label: "Active", value: active, stroke: "stroke-primary", dot: "bg-primary" },
    { label: "Pending", value: pending, stroke: "stroke-brand-accent", dot: "bg-brand-accent" },
    { label: "Sold", value: sold, stroke: "stroke-sage", dot: "bg-sage" },
  ].map((slice, i, all) => ({
    ...slice,
    share: (slice.value / sum) * 100,
    start: (all.slice(0, i).reduce((total, { value }) => total + value, 0) / sum) * 100,
  }));
  const visible = slices.filter(({ value }) => value);
  const gap = visible.length > 1 ? 1 : 0;

  return (
    <ChartCard title="Listing status" text="Active, pending and sold listings right now." empty={!sum && "No listings yet"}>
      <div className="flex flex-1 flex-wrap items-center justify-center gap-8 py-4">
        <Appear from={{ opacity: 0, rotate: -90, scale: 0.9 }} className="size-44">
          <svg viewBox="0 0 100 100" className="size-44 -rotate-90" aria-hidden>
            {visible.map(({ label, share, start, stroke }) => (
              <circle
                key={label}
                cx="50"
                cy="50"
                r="40"
                pathLength="100"
                strokeWidth="16"
                strokeDasharray={`${Math.max(share - gap, 0.5)} 100`}
                strokeDashoffset={-start}
                className={cn("fill-none", stroke)}
              />
            ))}
          </svg>
        </Appear>
        <ul className="min-w-32 space-y-3">
          {slices.map(({ label, value, dot }) => (
            <li key={label} className="flex items-center gap-2">
              <span className={cn("size-3 rounded-full", dot)} aria-hidden />
              {label}
              <strong className="ml-auto">{value.toLocaleString("en-US")}</strong>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}

// The API sends the categories with the most listings first.
export function CategoryChart({ categories }: { categories: PopularCategory[] }) {
  return (
    <ChartCard
      title="Popular categories"
      text="The 8 categories with the most active listings."
      empty={!categories.length && "No active listings yet"}
    >
      <ul className="space-y-3">
        {categories.slice(0, 8).map(({ name, listingCount }, i) => (
          <li key={name} className="space-y-1">
            <p className="flex justify-between gap-4">
              <span className="wrap-anywhere">{name}</span>
              <strong>{listingCount.toLocaleString("en-US")}</strong>
            </p>
            <Appear
              from={{ scaleX: 0 }}
              delay={i * 0.03}
              className="h-2.5 origin-left rounded-r-sm bg-primary"
              style={{ width: `${(listingCount / categories[0].listingCount) * 100}%` }}
            />
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
