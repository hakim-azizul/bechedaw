"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { ImageField } from "@/components/image-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api, ApiError, errorMessage } from "@/lib/api";
import type { Category } from "@/lib/categories";
import { optionalImageSchema, uploadImage } from "@/lib/upload";

// Validates the category form before anything is sent. Only the name is required.
// A switch that is on sends "on" and one that is off sends nothing, so this turns it into true/false.
const categoryFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(50, "Use at most 50 characters."),
  description: z.string().trim().max(300, "Use at most 300 characters."),
  image: optionalImageSchema,
  isActive: z.literal("on").optional().transform(Boolean),
});

type Props = { category?: Category; open: boolean; onOpenChange: (open: boolean) => void };

// Adds a category, or edits the given one.
export function CategoryDialog({ category, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "Add category"}</DialogTitle>
          <DialogDescription>Cards show the image cropped to 4:3.</DialogDescription>
        </DialogHeader>
        <CategoryForm category={category} onSaved={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({ category, onSaved }: { category?: Category; onSaved: () => void }) {
  const router = useRouter();
  const { errors, showErrors, clearError } = useFormErrors();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = categoryFormSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    const { image, ...fields } = result.data;
    setPending(true);
    try {
      // Without a new file the image is left out, so the current one stays.
      const body = image ? { ...fields, image: await uploadImage("category-image", image) } : fields;
      if (category) await api(`/categories/${category._id}`, "PATCH", body);
      else await api("/categories", "POST", body);
      toast.success(category ? "Category saved." : "Category added.");
      router.refresh();
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && err.code === "ERR_CATEGORY_EXISTS") {
        showErrors(form, [{ path: ["name"], message: err.message }]);
      }
      toast.error(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <TextField name="name" label="Name" defaultValue={category?.name} error={errors.name} />
        <TextField
          multiline
          name="description"
          label="Description (optional)"
          defaultValue={category?.description ?? ""}
          error={errors.description}
        />
        <ImageField
          name="image"
          label="Image (optional)"
          current={category?.image}
          previewClassName="aspect-[4/3] w-20 rounded-md"
          error={errors.image}
        />
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="isActive">Active</FieldLabel>
            <FieldDescription>Visitors can see this category.</FieldDescription>
          </FieldContent>
          <Switch id="isActive" name="isActive" defaultChecked={category?.isActive ?? true} />
        </Field>
        <DialogFooter>
          <Button type="submit" disabled={pending}>
            {pending && <Spinner />}
            {category ? "Save changes" : "Add category"}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}
