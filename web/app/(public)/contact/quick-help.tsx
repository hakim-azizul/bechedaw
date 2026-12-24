"use client";

import { ChevronRightIcon, CreditCardIcon, RotateCcwIcon, StoreIcon } from "lucide-react";
import Link from "next/link";
import { openAssistant } from "@/components/assistant/assistant";
import { IconBadge } from "./icon-badge";

const row = "flex w-full items-center gap-3 rounded-lg p-2 text-left font-medium transition-colors hover:bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

// Common questions: two open the assistant with the question, payments opens its part of the Terms page.
export function QuickHelp() {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-muted-foreground">Quick help</h2>
      <ul>
        <li>
          <button type="button" className={row} onClick={() => openAssistant("How do refunds work?")}>
            <IconBadge icon={RotateCcwIcon} />
            How refunds work
            <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" aria-hidden />
          </button>
        </li>
        <li>
          <button type="button" className={row} onClick={() => openAssistant("How can I sell on Bechedaw?")}>
            <IconBadge icon={StoreIcon} />
            How to sell
            <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" aria-hidden />
          </button>
        </li>
        <li>
          <Link href="/terms#buying-and-payment" className={row}>
            <IconBadge icon={CreditCardIcon} />
            Payments
            <ChevronRightIcon className="ml-auto size-4 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      </ul>
    </div>
  );
}
