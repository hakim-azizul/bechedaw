import { ClockIcon, MapPinIcon, TagIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cardHover, imageZoom } from "@/components/category-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { CONDITIONS, type Listing } from "@/lib/listings";

// Used on Browse, category pages and the home page. Show it in `cardGrid` for equal heights.
export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Card className={`group relative h-full pt-0 ${cardHover}`}>
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <Image
          src={listing.images[0]}
          alt=""
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={`object-cover ${imageZoom}`}
        />
        {listing.isReserved && (
          <Badge variant="warning" className="absolute top-3 left-3">
            <ClockIcon aria-hidden />
            Reserved
          </Badge>
        )}
      </div>
      <CardContent className="flex flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm text-muted-foreground">{listing.category.name}</span>
          <Badge variant="secondary">
            <TagIcon aria-hidden />
            {CONDITIONS[listing.condition]}
          </Badge>
        </div>
        <CardTitle>
          <h2 className="line-clamp-2 break-words">{listing.title}</h2>
        </CardTitle>
        <p className="line-clamp-2 text-sm break-words text-muted-foreground">{listing.description}</p>
        <div className="mt-auto pt-1">
          <p className="text-lg font-semibold">{formatPrice(listing.price)}</p>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPinIcon className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{listing.location}</span>
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline" className="w-full">
          {/* after:inset-0 makes the whole card clickable with this one link. Without prefetch, because
              Next.js would load every listing on the screen and the API would count that as a view.
              No press effect: a scaled link would shrink its ::after to the button, and a click on the
              rest of the card would then be lost. */}
          <Link href={`/listings/${listing._id}`} prefetch={false} className="after:absolute after:inset-0 active:scale-none!">
            View Details
            <span className="sr-only">: {listing.title}</span>
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function ListingCardSkeleton() {
  return (
    <Card className="pt-0">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <CardContent className="space-y-3">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-10" />
        <Skeleton className="h-6 w-1/2" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  );
}
