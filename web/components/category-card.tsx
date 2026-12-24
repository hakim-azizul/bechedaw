import { ShapesIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryAccents } from "@/lib/accents";
import type { Category } from "@/lib/categories";
import { cn } from "@/lib/utils";

// The grid for category cards and their skeletons.
export const cardGrid = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

// Pointed at, a card lifts a little with a soft shadow and its image zooms in slightly. Touch screens
// have no hover, and "reduce motion" keeps only the shadow.
export const cardHover = "transition duration-200 hover:shadow-lg hover:shadow-foreground/10 motion-safe:hover:-translate-y-1";
export const imageZoom = "transition-transform duration-300 ease-out motion-safe:group-hover:scale-104";

// The caption sits on its own soft tint with a colored stripe on top; `index` picks the color.
export function CategoryCard({ category, index }: { category: Category; index: number }) {
  const accent = categoryAccents[index % categoryAccents.length];
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className={`h-full gap-0 py-0 ${cardHover}`}>
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-secondary text-muted-foreground">
          {category.image ? (
            <Image
              src={category.image}
              alt=""
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className={`object-cover ${imageZoom}`}
            />
          ) : (
            <ShapesIcon className="size-10" aria-hidden />
          )}
        </div>
        <CardContent className={cn("flex-1 border-t-4 py-4", accent.tint, accent.base)}>
          <CardTitle>
            <h2>{category.name}</h2>
          </CardTitle>
          <p className="mt-1 line-clamp-2 text-base text-muted-foreground">{category.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

export function CategoryCardSkeleton() {
  return (
    <Card className="pt-0">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <CardContent className="space-y-2">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4" />
      </CardContent>
    </Card>
  );
}
