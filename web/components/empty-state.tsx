import { InboxIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// What a list shows when it has nothing: an icon, a short message and, when useful, the next step
// (docs/design/ux-states.md). Give href and action for a link, or children for another button.
export function EmptyState({
  icon: Icon = InboxIcon,
  text,
  href,
  action,
  children,
}: {
  icon?: LucideIcon;
  text: string;
  href?: string;
  action?: string;
  children?: ReactNode;
}) {
  return (
    <Card className="items-center py-16 text-center">
      <Icon className="size-10 text-muted-foreground" aria-hidden />
      <p className="text-muted-foreground">{text}</p>
      {href && (
        <Button asChild>
          <Link href={href}>{action}</Link>
        </Button>
      )}
      {children}
    </Card>
  );
}
