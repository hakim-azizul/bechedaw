import type { LucideIcon } from "lucide-react";

// A forest green icon on the light sage tint (7.8:1), the same for every row of the contact card.
export function IconBadge({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-primary">
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
