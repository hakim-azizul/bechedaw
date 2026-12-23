"use client";

import { ChevronRightIcon, CreditCardIcon, RotateCcwIcon, StoreIcon } from "lucide-react";
import Link from "next/link";
import { openAssistant } from "@/components/assistant/assistant";
import { accents } from "@/lib/accents";
import { cn } from "@/lib/utils";

const row = "flex w-full items-center gap-3 rounded-lg p-2 text-left font-medium transition-colors hover:bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

// Common questions: two open the assistant with the question, payments opens its part of the Terms page.
export function QuickHelp() {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-muted-foreground">Quick help</h2>
      <ul>
        <li>
          <button type="button" className={row} onClick={() => openAssistant("How do refunds work?")}>
            <Icon icon={RotateCcwIcon} accent={accents.mustard} />
            How refunds work
            <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" aria-hidden />
          </button>
        </li>
        <li>
          <button type="button" className={row} onClick={() => openAssistant("How can I sell on Bechedaw?")}>
            <Icon icon={StoreIcon} accent={accents.plum} />
            How to sell
            <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" aria-hidden />
          </button>
        </li>
        <li>
          <Link href="/terms#buying-and-payment" className={row}>
            <Icon icon={CreditCardIcon} accent={accents.teal} />
            Payments
            <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      </ul>
    </div>
  );
}

function Icon({ icon: Icon, accent }: { icon: typeof StoreIcon; accent: (typeof accents)["teal"] }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", accent.tint, accent.ink)}>
      <Icon className="size-4" aria-hidden />
    </span>
  );
}
