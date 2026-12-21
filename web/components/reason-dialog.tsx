"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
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
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useFormErrors } from "@/hooks/use-form-errors";
import { errorMessage } from "@/lib/api";

// Validates the reason for an action, such as a rejection, a ban or a refund. It is required, because
// someone else reads it.
const reasonSchema = z.object({
  reason: z.string().trim().min(1, "Give a reason.").max(300, "Use at most 300 characters."),
});

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  text: string;
  action: string;
  onConfirm: (reason: string) => Promise<void>;
};

// Like ConfirmDialog, for actions that need a reason, such as a rejection.
export function ReasonDialog({ open, onOpenChange, title, text, ...form }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="wrap-anywhere">{text}</DialogDescription>
        </DialogHeader>
        <ReasonForm {...form} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ReasonForm({ action, onConfirm, onDone }: Pick<Props, "action" | "onConfirm"> & { onDone: () => void }) {
  const { errors, showErrors, clearError } = useFormErrors();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = reasonSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    setPending(true);
    try {
      await onConfirm(result.data.reason);
      onDone();
    } catch (err) {
      toast.error(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <TextField multiline name="reason" label="Reason" error={errors.reason} />
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={pending}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" variant="destructive" disabled={pending}>
            {pending && <Spinner />}
            {action}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}
