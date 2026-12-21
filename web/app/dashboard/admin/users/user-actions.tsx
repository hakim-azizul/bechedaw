"use client";

import { BanIcon, EllipsisVerticalIcon, EyeIcon, StoreIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BanDialog } from "@/components/ban-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import type { User } from "./page";
import { UserDetails } from "./user-details";

// The menu at the end of a table row.
export function UserActions({ user }: { user: User }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"details" | "promote" | "ban" | null>(null);
  const { _id, name, isBanned } = user;
  const closeDialog = (open: boolean) => !open && setDialog(null);

  async function promote() {
    await api(`/users/${_id}/promote`, "POST");
    toast.success(`${name} is now a seller.`);
    router.refresh();
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${name}`}>
            <EllipsisVerticalIcon aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem onSelect={() => setDialog("details")}>
            <EyeIcon aria-hidden />
            View details
          </DropdownMenuItem>
          {/* The API refuses to promote a banned user. */}
          {!isBanned && (
            <DropdownMenuItem onSelect={() => setDialog("promote")}>
              <StoreIcon aria-hidden />
              Promote to seller
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant={isBanned ? "default" : "destructive"} onSelect={() => setDialog("ban")}>
            <BanIcon aria-hidden />
            {isBanned ? "Unban" : "Ban"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {dialog === "details" && <UserDetails user={user} onClose={() => setDialog(null)} />}
      <ConfirmDialog
        open={dialog === "promote"}
        onOpenChange={closeDialog}
        title="Promote to seller?"
        text={`${name} becomes an approved seller at once, without an application, and moves to Manage Sellers. This cannot be undone.`}
        action="Promote"
        variant="default"
        onConfirm={promote}
      />
      <BanDialog user={user} open={dialog === "ban"} onOpenChange={closeDialog} />
    </>
  );
}
