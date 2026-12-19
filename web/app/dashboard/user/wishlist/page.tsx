import { CircleCheckIcon, ClockIcon, HeartIcon, ImageOffIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageTitle } from "@/components/dashboard/page-title";
import { Pages, readPage } from "@/components/pages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { CONDITIONS, type Listing } from "@/lib/listings";
import { apiGetPage } from "@/lib/server-api";
import { guardDashboard } from "@/lib/session";
import { RemoveButton } from "./remove-button";

export const metadata: Metadata = { title: "Wishlist" };

const PATH = "/dashboard/user/wishlist";

// A listing that is not public now has only these two fields (Q-80).
type WishlistItem = (Listing & { status: "approved" | "sold" }) | { _id: string; status: "pending" | "rejected" };

// Approved sellers see their saved listings here too, with their own sidebar (Q-77).
export default async function WishlistPage({ searchParams }: PageProps<"/dashboard/user/wishlist">) {
  const { user } = await guardDashboard(PATH);
  const page = readPage((await searchParams).page);
  const { data, meta } = await apiGetPage<WishlistItem>(`/wishlist?page=${page}`);
  if (!data.length && page > 1) redirect(PATH); // the last item of this page was removed

  return (
    <>
      <PageTitle title="Wishlist" text="Listings that you saved for later." />
      {data.length ? (
        <ul className="space-y-4">
          {data.map((item) => (
            <li key={item._id}>
              <Item item={item} userId={user.id} />
            </li>
          ))}
        </ul>
      ) : (
        <Card className="items-center py-16 text-center">
          <HeartIcon className="size-10 text-muted-foreground" aria-hidden />
          <p className="text-muted-foreground">Wishlist is empty</p>
          <Button asChild>
            <Link href="/listings">Browse listings</Link>
          </Button>
        </Card>
      )}
      <Pages {...meta} url={(number) => `${PATH}?page=${number}`} />
    </>
  );
}

function Item({ item, userId }: { item: WishlistItem; userId: string }) {
  const isPublic = item.status === "approved" || item.status === "sold";

  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className="relative flex aspect-[4/3] w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-secondary text-muted-foreground sm:w-32">
          {isPublic ? (
            <Image src={item.images[0]} alt="" fill sizes="128px" className="object-cover" />
          ) : (
            <ImageOffIcon aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          {isPublic ? (
            <>
              {/* Without prefetch, because the API would count that as a view. */}
              <Link
                href={`/listings/${item._id}`}
                prefetch={false}
                className="font-medium wrap-anywhere underline-offset-4 hover:underline"
              >
                {item.title}
              </Link>
              <p className="font-semibold">{formatPrice(item.price)}</p>
              <p className="text-sm wrap-anywhere text-muted-foreground">
                {CONDITIONS[item.condition]} · {item.location}
              </p>
              {item.status === "sold" ? (
                <Badge>
                  <CircleCheckIcon aria-hidden />
                  Sold
                </Badge>
              ) : (
                item.isReserved && (
                  <Badge variant="warning">
                    <ClockIcon aria-hidden />
                    Reserved
                  </Badge>
                )
              )}
            </>
          ) : (
            <p className="text-muted-foreground">This listing is no longer available.</p>
          )}
        </div>
        <RemoveButton userId={userId} listingId={item._id} title={isPublic ? item.title : "this listing"} />
      </CardContent>
    </Card>
  );
}
