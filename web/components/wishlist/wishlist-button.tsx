"use client";

import { HeartIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { getChange, setSaved } from "@/lib/wishlist";

// Saves the listing or removes it again. It does not reload the page, because that counts as a view.
export function WishlistButton({
  userId,
  listingId,
  isWishlisted,
}: {
  userId: string;
  listingId: string;
  isWishlisted: boolean;
}) {
  const [isSaved, setIsSaved] = useState(getChange(userId, listingId) ?? isWishlisted);
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      await setSaved(userId, listingId, !isSaved);
      setIsSaved(!isSaved);
      toast.success(isSaved ? "Removed from your wishlist." : "Added to your wishlist.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setPending(false);
  }

  return (
    <Button variant="outline" size="lg" className="w-full" disabled={pending} onClick={handleClick}>
      {/* The heart pops once when the listing is saved. */}
      <motion.span className="inline-flex" initial={false} animate={{ scale: isSaved ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3 }}>
        <HeartIcon className={isSaved ? "fill-current text-primary" : ""} aria-hidden />
      </motion.span>
      {isSaved ? "Remove from Wishlist" : "Add to Wishlist"}
    </Button>
  );
}
