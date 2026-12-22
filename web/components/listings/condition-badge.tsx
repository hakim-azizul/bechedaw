import { TagIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { accents } from "@/lib/accents";
import { CONDITIONS, type Listing } from "@/lib/listings";
import { cn } from "@/lib/utils";

// Each condition has its own color (Q-122); the text and the tag icon still say which one it is.
const colors = { new: accents.teal, "like-new": accents.plum, used: accents.mustard, refurbished: accents.coral };

export function ConditionBadge({ condition }: { condition: Listing["condition"] }) {
  const { tint, ink } = colors[condition];
  return (
    <Badge className={cn(tint, ink)}>
      <TagIcon aria-hidden />
      {CONDITIONS[condition]}
    </Badge>
  );
}
