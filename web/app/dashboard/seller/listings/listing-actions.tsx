"use client";

import { EllipsisVerticalIcon, EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import type { Listing } from "@/lib/listings";

// The menu at the end of a table row. A sold listing can only be viewed.
export function ListingActions({ listing: { _id, title, status } }: { listing: Listing }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    await api(`/listings/${_id}`, "DELETE");
    toast.success("Listing deleted.");
    router.refresh();
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${title}`}>
            <EllipsisVerticalIcon aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/listings/${_id}`}>
              <EyeIcon aria-hidden />
              View
            </Link>
          </DropdownMenuItem>
          {status !== "sold" && (
            <>
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/seller/listings/${_id}/edit`}>
                  <PencilIcon aria-hidden />
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
                <Trash2Icon aria-hidden />
                Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this listing?"
        text={`“${title}” disappears from the site. This cannot be undone. Past orders and reviews stay.`}
        action="Delete"
        onConfirm={handleDelete}
      />
    </>
  );
}
