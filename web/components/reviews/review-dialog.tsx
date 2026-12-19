"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Star } from "@/components/reviews/review-card";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/orders";

// Validates the review form with the same limits as the API: 1 to 5 stars and a comment. A form gives
// text, so coerce turns "5" into 5. Without a chosen star there is no number, which shows the message.
const reviewSchema = z.object({
  rating: z.coerce.number("Choose a rating.").int().min(1).max(5),
  comment: z.string().trim().min(1, "Write a comment.").max(500, "Use at most 500 characters."),
});

type Props = { order: Order; open: boolean; onOpenChange: (open: boolean) => void };

export function ReviewDialog({ order, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave a review</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            How was buying “{order.snapshot.title}” from {order.seller.name}? Everyone can read your review and your
            name. You cannot change it later.
          </DialogDescription>
        </DialogHeader>
        <ReviewForm orderId={order._id} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ReviewForm({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const router = useRouter();
  const { errors, showErrors, clearError } = useFormErrors();
  const [rating, setRating] = useState(0);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = reviewSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    setPending(true);
    try {
      await api("/reviews", "POST", { orderId, ...result.data });
      toast.success("Thank you for your review.");
      onDone();
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <FieldSet aria-describedby="rating-note">
          <FieldLegend variant="label">Rating</FieldLegend>
          {/* Real radio buttons under the stars, so the arrow keys and screen readers work. */}
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <label
                key={star}
                className="relative cursor-pointer rounded-md p-1.5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
              >
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === star}
                  onChange={() => setRating(star)}
                  aria-label={star === 1 ? "1 star" : `${star} stars`}
                  className="sr-only"
                />
                <Star isFilled={star <= rating} className="size-7" />
              </label>
            ))}
          </div>
          <div id="rating-note" className="empty:hidden">
            {errors.rating && <FieldError>{errors.rating}</FieldError>}
          </div>
        </FieldSet>
        <TextField multiline name="comment" label="Comment" hint="At most 500 characters." error={errors.comment} />
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={pending}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" disabled={pending}>
            {pending && <Spinner />}
            Send review
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}
