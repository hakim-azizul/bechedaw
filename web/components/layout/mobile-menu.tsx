"use client";

import { MenuIcon } from "lucide-react";
import { useState, type MouseEvent, type ReactNode } from "react";
import { NavLinks } from "@/components/layout/nav-links";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  function closeOnLink(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="ml-auto sm:ml-0 lg:hidden" aria-label="Open menu">
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <div
          className="flex flex-col gap-3 overflow-y-auto px-4 pb-4"
          onClick={closeOnLink}
          onSubmit={() => setOpen(false)}
        >
          <nav aria-label="Mobile" className="flex flex-col">
            <NavLinks />
          </nav>
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}
