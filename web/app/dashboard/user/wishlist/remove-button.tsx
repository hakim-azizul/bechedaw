"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { setSaved } from "@/lib/wishlist";

export function RemoveButton({ userId, listingId, title }: { userId: string; listingId: string; title: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleClick = () =>
    startTransition(async () => {
      try {
        await setSaved(userId, listingId, false);
        toast.success("Removed from your wishlist.");
        startTransition(() => router.refresh()); // the button stays disabled until the new list is there
      } catch (err) {
        toast.error(errorMessage(err));
      }
    });

  return (
    <Button
      variant="ghost"
      size="icon"
      className="shrink-0"
      disabled={pending}
      onClick={handleClick}
      aria-label={`Remove ${title} from your wishlist`}
    >
      <Trash2Icon aria-hidden />
    </Button>
  );
}
