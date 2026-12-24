import {
  CalendarIcon,
  CircleCheckIcon,
  ClockIcon,
  EyeIcon,
  EyeOffIcon,
  HeartIcon,
  MapPinIcon,
  StarIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConditionBadge } from "@/components/listings/condition-badge";
import { ListingGallery } from "@/components/listings/listing-gallery";
import { LoadError } from "@/components/load-error";
import { ReviewCard } from "@/components/reviews/review-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { formatDate, formatPrice } from "@/lib/format";
import { getListing, type ListingDetails } from "@/lib/listing-details";
import { CONDITIONS } from "@/lib/listings";
import { blockedText, getOpenOrder } from "@/lib/orders";
import { loginPath } from "@/lib/redirects";
import { getSellerReviews } from "@/lib/reviews";
import { breadcrumbs, JsonLd, noIndex, pageMetadata, shorten, SITE_URL } from "@/lib/seo";
import { getSession } from "@/lib/session";

type Props = PageProps<"/listings/[id]">;

// The share tags show the first photo; the description starts with the price, condition and area.
// getListing is cached, so this and the page make one request and count one view.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getListing((await params).id);
  if (!listing) return { title: "Listing not found", robots: noIndex };

  const { _id, title, price, condition, location, description, images } = listing;
  return {
    ...pageMetadata({
      title,
      description: shorten(`${formatPrice(price)} · ${CONDITIONS[condition]} · ${location}. ${description}`),
      path: `/listings/${_id}`,
      image: images[0],
    }),
    ...(listing.preview && { robots: noIndex }),
  };
}

// schema.org knows three conditions; "Like new" is a used item.
const itemCondition = {
  new: "NewCondition",
  "like-new": "UsedCondition",
  used: "UsedCondition",
  refurbished: "RefurbishedCondition",
};

// The listing as a Product with one Offer in BDT, and the trail Home > Categories > category > listing.
function structuredData({ _id, title, description, images, price, condition, location, status, category }: ListingDetails) {
  const url = `${SITE_URL}/listings/${_id}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: title,
      description,
      image: images,
      category: category.name,
      url,
      offers: {
        "@type": "Offer",
        url,
        price,
        priceCurrency: "BDT",
        availability: `https://schema.org/${status === "sold" ? "SoldOut" : "InStock"}`,
        itemCondition: `https://schema.org/${itemCondition[condition]}`,
        availableAtOrFrom: { "@type": "Place", name: location },
      },
    },
    breadcrumbs([
      { name: "Categories", path: "/categories" },
      { name: category.name, path: `/categories/${category.slug}` },
      { name: title, path: `/listings/${_id}` },
    ]),
  ];
}

export default async function ListingPage({ params }: Props) {
  const listing = await getListing((await params).id);
  if (!listing) notFound();

  const { title, price, condition, category, seller } = listing;

  return (
    <div className="page-container animate-in space-y-14 pt-10 pb-14 duration-300 fade-in lg:space-y-16 lg:pt-12 lg:pb-24">
      {listing.preview ? <PreviewBanner listing={listing} /> : <JsonLd data={structuredData(listing)} />}
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        <ListingGallery images={listing.images} title={title} />
        <div className="min-w-0 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="link" className="h-auto p-0">
                <Link href={`/categories/${category.slug}`}>{category.name}</Link>
              </Button>
              <ConditionBadge condition={condition} />
              {listing.status === "sold" && (
                <Badge>
                  <CircleCheckIcon aria-hidden />
                  Sold
                </Badge>
              )}
            </div>
            <h1 className="text-h2 break-words">{title}</h1>
            <p className="text-2xl font-semibold text-brand-accent-strong">{formatPrice(price)}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground [&_li]:flex [&_li]:items-center [&_li]:gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0">
              <li>
                <MapPinIcon aria-hidden />
                {listing.location}
              </li>
              <li>
                <CalendarIcon aria-hidden />
                {formatDate(listing.createdAt)}
              </li>
              <li>
                <EyeIcon aria-hidden />
                {listing.views === 1 ? "1 view" : `${listing.views} views`}
              </li>
            </ul>
          </div>
          <BuyNow listing={listing} />
          <Wishlist listing={listing} />
          <Card>
            <CardContent className="space-y-1">
              <p className="text-sm text-muted-foreground">Sold by</p>
              <p className="font-semibold break-words">{seller.name}</p>
              <TrustScore {...seller.trustScore} />
            </CardContent>
          </Card>
          <section className="space-y-2">
            <h2 className="text-h3">Description</h2>
            <p className="max-w-prose break-words whitespace-pre-line text-muted-foreground">{listing.description}</p>
          </section>
        </div>
      </div>
      {seller.trustScore.reviewCount > 0 && (
        <section className="space-y-4">
          <h2 className="text-h3">Seller reviews</h2>
          <Suspense fallback={<Skeleton className="h-40 rounded-xl" />}>
            <SellerReviews sellerId={seller._id} />
          </Suspense>
        </section>
      )}
    </div>
  );
}

// Only offers what the checkout will accept: admins and the seller cannot buy this listing.
async function BuyNow({ listing }: { listing: ListingDetails }) {
  if (listing.status !== "approved" || listing.preview) return null;

  const session = await getSession();
  if (session?.role === "admin") return null;
  if (session?.user.id === listing.seller._id) {
    return <p className="text-sm text-muted-foreground">This is your own listing.</p>;
  }
  if (listing.blockedUntil) {
    return (
      <div className="space-y-2">
        <Button size="lg" className="w-full" disabled>
          <ClockIcon />
          Buy Now
        </Button>
        <p className="text-sm text-muted-foreground">{blockedText(listing.blockedUntil)}</p>
      </div>
    );
  }
  if (listing.isReserved) {
    // The buyer who reserved it can go on paying.
    if (session && !session.isBanned && (await getOpenOrder(listing._id))) {
      return (
        <Button asChild size="lg" className="w-full">
          <Link href={`/checkout/${listing._id}`}>Continue payment</Link>
        </Button>
      );
    }
    return (
      <div className="space-y-2">
        <Button size="lg" className="w-full" disabled>
          <ClockIcon />
          Reserved
        </Button>
        <p className="text-sm text-muted-foreground">
          Another buyer is paying for this item right now. If they do not finish, it becomes available again.
        </p>
      </div>
    );
  }
  return (
    <Button asChild size="lg" className="w-full">
      <Link href={`/checkout/${listing._id}`}>Buy Now</Link>
    </Button>
  );
}

// For everyone who can save this listing. Guests log in first and then come back.
async function Wishlist({ listing }: { listing: ListingDetails }) {
  if (listing.status !== "approved" || listing.preview) return null;

  const session = await getSession();
  if (session?.isBanned || session?.role === "admin" || session?.user.id === listing.seller._id) return null;
  if (session) {
    return <WishlistButton userId={session.user.id} listingId={listing._id} isWishlisted={!!listing.isWishlisted} />;
  }
  return (
    <Button asChild variant="outline" size="lg" className="w-full">
      <Link href={loginPath(`/listings/${listing._id}`)}>
        <HeartIcon aria-hidden />
        Add to Wishlist
      </Link>
    </Button>
  );
}

// Only the newest 6. Pages would need a reload of this page, and that counts as a view.
async function SellerReviews({ sellerId }: { sellerId: string }) {
  const reviews = await getSellerReviews(sellerId, 6).catch(() => null);
  if (!reviews) return <LoadError text="The reviews could not be loaded." />;

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {reviews.map(({ name, createdAt, ...review }, index) => (
        <li key={index}>
          <ReviewCard {...review}>
            {name} · {formatDate(createdAt)}
          </ReviewCard>
        </li>
      ))}
    </ul>
  );
}

function TrustScore({ averageRating, reviewCount }: ListingDetails["seller"]["trustScore"]) {
  if (averageRating === null) return <p className="text-sm text-muted-foreground">No reviews yet</p>;
  return (
    <p className="flex items-center gap-1.5 text-sm">
      <StarIcon className="size-4 fill-current text-brand-accent" aria-hidden />
      <span className="font-medium">
        {averageRating.toFixed(1)}
        <span className="sr-only"> out of 5</span>
      </span>
      <span className="text-muted-foreground">
        ({reviewCount === 1 ? "1 review" : `${reviewCount} reviews`})
      </span>
    </p>
  );
}

function PreviewBanner({ listing: { status, rejectionReason } }: { listing: ListingDetails }) {
  const text = {
    pending: "This listing is waiting for approval.",
    rejected: `This listing was rejected. Reason: ${rejectionReason}`,
    // Only admins get here with these two.
    approved: "This listing is deleted, or its seller is banned.",
    sold: "This listing is deleted, or its seller is banned.",
  }[status];

  return (
    <div className="flex gap-3 rounded-xl border border-warning/40 bg-card p-4">
      <EyeOffIcon className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
      <div className="min-w-0">
        <p className="font-semibold">Preview: buyers cannot see this page</p>
        <p className="text-sm break-words text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
