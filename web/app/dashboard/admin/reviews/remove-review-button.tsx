"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { AdminReview } from "@/lib/reviews";

export function RemoveReviewButton({ review: { _id, title, reviewer } }: { review: AdminReview }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function remove() {
    await api(`/reviews/${_id}`, "DELETE");
    toast.success("Review removed.");
    router.refresh();
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Remove the review of ${reviewer.name} about ${title}`}
        onClick={() => setOpen(true)}
      >
        <Trash2Icon aria-hidden />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Remove this review?"
        text={`The review of ${reviewer.name} about “${title}” disappears everywhere and no longer counts for the seller. The buyer cannot write another one for this order. This cannot be undone.`}
        action="Remove review"
        onConfirm={remove}
      />
    </>
  );
}
