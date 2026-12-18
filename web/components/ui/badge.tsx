import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Always give a badge text (and an icon for statuses), so color is never the only signal.
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border bg-card px-2.5 py-0.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      variant: {
        neutral: "text-muted-foreground",
        accent: "border-accent/40 text-accent",
        success: "border-success/40 text-success",
        warning: "border-warning/40 text-warning",
        danger: "border-destructive/40 text-destructive",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
