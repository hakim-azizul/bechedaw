"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { DocumentField } from "@/components/seller/document-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api, errorMessage } from "@/lib/api";
import { documentSchema, uploadDocument } from "@/lib/upload";

// Validates the upload form: here the document is required.
const documentFormSchema = z.object({ document: documentSchema });

// Adds the document to an application that was sent without one.
export function DocumentForm({ applicationId }: { applicationId: string }) {
  const router = useRouter();
  const { errors, showErrors, clearError } = useFormErrors();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = documentFormSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    setPending(true);
    try {
      const publicId = await uploadDocument(result.data.document);
      await api(`/seller-applications/${applicationId}/document`, "POST", { publicId });
      toast.success("Document uploaded.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
    router.refresh(); // also after an error: an admin may have decided in the meantime
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <DocumentField name="document" label="NID or other identity document" error={errors.document} />
        <Button type="submit" disabled={pending} className="sm:self-start">
          {pending && <Spinner />}
          Upload document
        </Button>
      </FieldGroup>
    </form>
  );
}
