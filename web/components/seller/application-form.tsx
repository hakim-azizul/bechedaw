"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DocumentField } from "@/components/seller/document-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api } from "@/lib/api";
import type { SellerApplication } from "@/lib/seller-application";
import { optionalDocumentSchema, uploadDocument } from "@/lib/upload";

// Validates the seller application with the same limits as the API. Only the business name is
// required; the document can be added later.
const applicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(1, "Business name is required.")
    .max(100, "Use at most 100 characters."),
  businessDescription: z.string().trim().max(1000, "Use at most 1000 characters."),
  document: optionalDocumentSchema,
});

// Applies for the first time, or again after `previous` was rejected.
export function ApplicationForm({ previous }: { previous?: SellerApplication }) {
  const router = useRouter();
  const { errors, showErrors, clearError } = useFormErrors();
  const [checked, setChecked] = useState<z.infer<typeof applicationSchema> | null>(null); // waits for the confirmation

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = applicationSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);
    setChecked(result.data);
  }

  async function handleConfirm() {
    const { document, ...business } = checked!;
    await api(previous ? `/seller-applications/${previous._id}/reapply` : "/seller-applications", "POST", {
      ...business,
      ...(document && { nidOrDocument: await uploadDocument(document) }),
    });
    toast.success("Application sent.");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <TextField
          name="businessName"
          label="Business name"
          autoComplete="organization"
          hint="Your own name is fine too."
          defaultValue={previous?.businessName}
          error={errors.businessName}
        />
        <TextField
          multiline
          name="businessDescription"
          label="What do you want to sell? (optional)"
          defaultValue={previous?.businessDescription ?? ""}
          error={errors.businessDescription}
        />
        <DocumentField
          name="document"
          label="NID or other identity document"
          hint="You can add it later, but we cannot approve you without it."
          error={errors.document}
        />
        <Button type="submit" className="sm:self-start">
          {previous ? "Apply again" : "Send application"}
        </Button>
      </FieldGroup>
      <ConfirmDialog
        open={!!checked}
        onOpenChange={(open) => !open && setChecked(null)}
        title="Send your application?"
        text="You cannot change it while we review it."
        action="Send"
        variant="default"
        onConfirm={handleConfirm}
      />
    </form>
  );
}
