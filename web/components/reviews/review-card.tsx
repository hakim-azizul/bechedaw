import { StarIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

// The stars and the comment of one review. `children` tells who wrote it, or what it is about.
export function ReviewCard({ rating, comment, children }: { rating: number; comment: string; children: ReactNode }) {
  return (
    <Card className="h-full">
      <CardContent className="flex flex-1 flex-col gap-3">
        <Stars rating={rating} />
        <p className="flex-1 wrap-anywhere whitespace-pre-line">{comment}</p>
        <div className="text-sm wrap-anywhere text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}

export function Stars({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} isFilled={star <= rating} className="size-4" />
      ))}
    </div>
  );
}

export function Star({ isFilled, className }: { isFilled: boolean; className: string }) {
  return (
    <StarIcon className={`${className} ${isFilled ? "fill-current text-brand-accent" : "text-muted-foreground"}`} aria-hidden />
  );
}
