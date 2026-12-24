import { ClockIcon, PackageXIcon, ShieldCheckIcon } from "lucide-react";
import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { MessagePage } from "@/components/layout/message-page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { getListing } from "@/lib/listing-details";
import { blockedText, getOpenOrder } from "@/lib/orders";
import { loginPath } from "@/lib/redirects";
import { apiGet } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: noIndex };

export default async function CheckoutPage({ params }: PageProps<"/checkout/[listingId]">) {
  const { listingId } = await params;
  const session = await getSession();
  if (!session) redirect(loginPath(`/checkout/${listingId}`));
  if (session.isBanned) redirect("/banned");
  if (session.role === "admin") redirect("/unauthorized");

  const listing = await getListing(listingId);
  if (!listing) notFound();
  if (listing.seller._id === session.user.id) {
    return (
      <Unavailable icon={<PackageXIcon aria-hidden />} title="This is your own listing" text="You cannot buy your own item." />
    );
  }
  if (listing.status !== "approved") {
    return (
      <Unavailable
        icon={<PackageXIcon aria-hidden />}
        title="No longer available"
        text={`"${listing.title}" has already been sold.`}
      />
    );
  }
  if (listing.blockedUntil) {
    return (
      <Unavailable
        icon={<ClockIcon aria-hidden />}
        title="You cannot order this yet"
        text={blockedText(listing.blockedUntil)}
      />
    );
  }
  const openOrder = listing.isReserved ? await getOpenOrder(listing._id) : undefined;
  if (listing.isReserved && !openOrder) {
    return (
      <Unavailable
        icon={<ClockIcon aria-hidden />}
        title="Reserved by another buyer"
        text="Someone is paying for this item right now. If they do not finish, it becomes available again."
      />
    );
  }

  const profile = await apiGet<{ name: string; phone: string | null; address: string | null }>("/users/me");

  return (
    <div className="mx-auto w-full max-w-5xl animate-in space-y-8 px-4 py-12 duration-300 fade-in sm:px-6">
      <h1 className="text-h1">Checkout</h1>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2 className="text-h3">Delivery details</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CheckoutForm
              listingId={listing._id}
              defaults={{
                name: profile.name,
                phone: profile.phone,
                shippingAddress: profile.address,
                ...openOrder?.buyerContact,
                ...(openOrder && { shippingAddress: openOrder.shippingAddress }),
              }}
            />
          </CardContent>
        </Card>
        <Card className="pt-0 max-lg:order-first">
          <div className="relative aspect-[4/3] bg-secondary">
            <Image src={listing.images[0]} alt="" fill sizes="(min-width: 1024px) 22rem, 100vw" className="object-cover" />
          </div>
          <CardContent className="space-y-4">
            <div>
              <h2 className="text-h3 break-words">{listing.title}</h2>
              <p className="text-sm break-words text-muted-foreground">Sold by {listing.seller.name}</p>
            </div>
            <p className="flex items-center justify-between gap-4 border-t pt-4 font-semibold">
              Total
              <span className="text-lg">{formatPrice(listing.price)}</span>
            </p>
            <p className="flex gap-2 text-sm text-muted-foreground">
              <ShieldCheckIcon className="size-5 shrink-0 text-success" aria-hidden />
              You pay on Stripe&apos;s secure page. We never see your card details.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Unavailable(props: { icon: ReactNode; title: string; text: string }) {
  return (
    <MessagePage {...props}>
      <Button asChild variant="outline">
        <Link href="/listings">Browse listings</Link>
      </Button>
    </MessagePage>
  );
}
