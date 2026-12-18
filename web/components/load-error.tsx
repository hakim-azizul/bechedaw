"use client";

import { RefreshCwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

// For one section that could not load, while the rest of the page works.
export function LoadError({ text }: { text: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
      <p className="text-muted-foreground">{text}</p>
      <Button variant="outline" disabled={isPending} onClick={() => startTransition(() => router.refresh())}>
        <RefreshCwIcon />
        Try again
      </Button>
    </div>
  );
}
