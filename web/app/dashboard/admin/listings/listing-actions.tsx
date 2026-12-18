"use client";

import { CheckIcon, EllipsisVerticalIcon, EyeIcon, StarIcon, StarOffIcon, Trash2Icon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ReasonDialog } from "@/components/reason-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api, errorMessage } from "@/lib/api";
import type { Listing } from "@/lib/listings";

// The menu at the end of a table row. What an admin can do depends on the status.
export function ListingActions({ listing }: { listing: Listing }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const { _id, title, status, isFeatured } = listing;
  const isPending = status === "pending";

  async function send(action: "approve" | "reject" | "remove" | "feature", message: string, body?: object) {
    await api(`/listings/${_id}/${action}`, "POST", body);
    toast.success(message);
    router.refresh();
  }

  // For the actions without a dialog.
  const showError = (err: unknown) => void toast.error(errorMessage(err));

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
          {isPending && (
            <DropdownMenuItem onSelect={() => send("approve", "Listing approved.").catch(showError)}>
              <CheckIcon aria-hidden />
              Approve
            </DropdownMenuItem>
          )}
          {(status === "approved" || isFeatured) && (
            <DropdownMenuItem
              onSelect={() =>
                send("feature", isFeatured ? "No longer featured." : "Listing featured.", {
                  isFeatured: !isFeatured,
                }).catch(showError)
              }
            >
              {isFeatured ? <StarOffIcon aria-hidden /> : <StarIcon aria-hidden />}
              {isFeatured ? "Unfeature" : "Feature"}
            </DropdownMenuItem>
          )}
          {(isPending || status === "approved") && (
            <DropdownMenuItem variant="destructive" onSelect={() => setAsking(true)}>
              {isPending ? <XIcon aria-hidden /> : <Trash2Icon aria-hidden />}
              {isPending ? "Reject" : "Remove"}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ReasonDialog
        open={asking}
        onOpenChange={setAsking}
        title={isPending ? "Reject this listing?" : "Remove this listing?"}
        text={`Buyers will not see “${title}”. The seller gets to read the reason and can send it in again.`}
        action={isPending ? "Reject" : "Remove"}
        onConfirm={(reason) =>
          isPending ? send("reject", "Listing rejected.", { reason }) : send("remove", "Listing removed.", { reason })
        }
      />
    </>
  );
}
