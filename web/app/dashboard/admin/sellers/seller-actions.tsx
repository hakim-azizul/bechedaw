"use client";

import { BanIcon, EllipsisVerticalIcon, TagIcon, TruckIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BanDialog } from "@/components/ban-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Seller } from "./page";
import { SellerListings } from "./seller-listings";

// The menu at the end of a table row.
export function SellerActions({ seller }: { seller: Seller }) {
  const [dialog, setDialog] = useState<"listings" | "ban" | null>(null);
  const { _id, name, isBanned } = seller;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${name}`}>
            <EllipsisVerticalIcon aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem onSelect={() => setDialog("listings")}>
            <TagIcon aria-hidden />
            View listings
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/admin/orders?sellerId=${_id}`}>
              <TruckIcon aria-hidden />
              View sales
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem variant={isBanned ? "default" : "destructive"} onSelect={() => setDialog("ban")}>
            <BanIcon aria-hidden />
            {isBanned ? "Unban" : "Ban"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {dialog === "listings" && <SellerListings seller={seller} onClose={() => setDialog(null)} />}
      <BanDialog user={seller} open={dialog === "ban"} onOpenChange={(open) => !open && setDialog(null)} />
    </>
  );
}
