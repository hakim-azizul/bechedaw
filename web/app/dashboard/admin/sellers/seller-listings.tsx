"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "@/components/listings/status-badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/listings";
import type { Seller } from "./page";

// A drawer with the newest listings of a seller (Q-78).
export function SellerListings({ seller }: { seller: Seller }) {
  const [listings, setListings] = useState<Listing[]>();
  const [error, setError] = useState("");
  const { _id, name, businessName, listingCount, salesCount, salesTotal } = seller;

  function load(open: boolean) {
    if (!open) return;
    setError("");
    api<Listing[]>(`/admin/listings?sellerId=${_id}`).then(setListings, (err) => setError(errorMessage(err)));
  }

  return (
    <Sheet onOpenChange={load}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`View ${name}`}>
          View
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="wrap-anywhere">{businessName ?? name}</SheetTitle>
          <SheetDescription>
            {listingCount} listings · {salesCount} sales · {formatPrice(salesTotal)}
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-4">
          {error && <p className="text-destructive">{error}</p>}
          {!listings && !error && <Skeleton className="h-40" />}
          {listings?.length === 0 && <p className="text-muted-foreground">No listings yet</p>}
          <ul className="divide-y">
            {listings?.map((listing) => (
              <li key={listing._id} className="space-y-1 py-3">
                <Link href={`/listings/${listing._id}`} className="font-medium wrap-anywhere hover:underline">
                  {listing.title}
                </Link>
                <div className="flex items-center justify-between gap-2 text-sm">
                  {formatPrice(listing.price)}
                  <StatusBadge status={listing.status} />
                </div>
              </li>
            ))}
          </ul>
          {!!listings?.length && (
            <Button asChild variant="outline" className="w-full">
              <Link href={`/dashboard/admin/listings?sellerId=${_id}`}>Manage these listings</Link>
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
