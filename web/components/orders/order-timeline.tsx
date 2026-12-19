import { orderStatuses } from "@/components/orders/order-badges";
import { formatDateTime } from "@/lib/format";
import type { OrderDetails } from "@/lib/orders";

// Every change of an order, oldest first. `actors` says what to call the two sides.
export function OrderTimeline({
  timeline,
  actors,
}: {
  timeline: OrderDetails["timeline"];
  actors: { buyer: string; seller: string };
}) {
  const names = { ...actors, admin: "Admin", system: "Bechedaw" };

  return (
    <ol>
      {timeline.map(({ status, at, byRole, note }, index) => {
        const { label, icon: Icon } = orderStatuses[status];
        return (
          <li key={index} className="relative flex gap-3 pb-6 last:pb-0">
            {index < timeline.length - 1 && (
              <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />
            )}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <Icon aria-hidden className="size-4" />
            </span>
            <div className="min-w-0 text-sm">
              <p className="font-medium">{label}</p>
              <p className="wrap-anywhere">{note}</p>
              <p className="text-muted-foreground wrap-anywhere">
                <time dateTime={at}>{formatDateTime(at)}</time> · {names[byRole]}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
