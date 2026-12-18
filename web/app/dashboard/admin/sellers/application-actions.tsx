"use client";

import { CheckIcon, EllipsisVerticalIcon, FileTextIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ReasonDialog } from "@/components/reason-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api, errorMessage } from "@/lib/api";
import type { Application } from "./page";

// The menu at the end of a table row. A decided application without a document needs none.
export function ApplicationActions({ application }: { application: Application }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const { _id, businessName, status, nidOrDocument } = application;
  const isPending = status === "pending";
  if (!isPending && !nidOrDocument) return null;

  // Opens the tab before the link is loaded: browsers block a tab that opens later than the click.
  async function viewDocument() {
    const tab = window.open("", "_blank");
    if (!tab) return toast.error("Allow pop-ups for this site to see the document.");
    try {
      const { url } = await api<{ url: string }>(`/uploads/document/${_id}`);
      tab.opener = null;
      tab.location.replace(url);
    } catch (err) {
      tab.close();
      toast.error(errorMessage(err));
    }
  }

  async function approve() {
    await api(`/seller-applications/${_id}/approve`, "POST");
    toast.success("Seller approved.");
    router.refresh();
  }

  async function reject(reason: string) {
    await api(`/seller-applications/${_id}/reject`, "POST", { reason });
    toast.success("Application rejected.");
    router.refresh();
  }

  const closeDialog = (open: boolean) => !open && setDialog(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${businessName}`}>
            <EllipsisVerticalIcon aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem disabled={!nidOrDocument} onSelect={viewDocument}>
            <FileTextIcon aria-hidden />
            {nidOrDocument ? "View document" : "No document yet"}
          </DropdownMenuItem>
          {isPending && (
            <>
              <DropdownMenuItem disabled={!nidOrDocument} onSelect={() => setDialog("approve")}>
                <CheckIcon aria-hidden />
                Approve
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => setDialog("reject")}>
                <XIcon aria-hidden />
                Reject
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={dialog === "approve"}
        onOpenChange={closeDialog}
        title="Approve this seller?"
        text={`“${businessName}” can then create listings. Check the document first.`}
        action="Approve"
        variant="default"
        onConfirm={approve}
      />
      <ReasonDialog
        open={dialog === "reject"}
        onOpenChange={closeDialog}
        title="Reject this application?"
        text={`“${businessName}” gets to read the reason and can apply again.`}
        action="Reject"
        onConfirm={reject}
      />
    </>
  );
}
