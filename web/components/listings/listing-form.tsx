"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { ImagesField, MAX_IMAGES, type ListingImage } from "@/components/listings/images-field";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api, ApiError, errorMessage } from "@/lib/api";
import { CONDITIONS, type Listing } from "@/lib/listings";
import { uploadImage } from "@/lib/upload";

// Validates the listing form with the same limits as the API (api/src/modules/listings).
// - price: an input always gives text, so an empty one is refused first and then turned into a number
// - images: only the number of them; ImagesField already checked the type and size of each file
const listingSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(100, "Use at most 100 characters."),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(2000, "Use at most 2000 characters."),
  categoryId: z.string().min(1, "Choose a category."),
  condition: z.string().min(1, "Choose a condition."),
  price: z
    .string()
    .min(1, "Enter a price.")
    .transform(Number)
    .pipe(
      z
        .number("Enter a price.")
        .min(100, "The lowest price is BDT 100.")
        .max(100_000_000, "The price is too high.")
        .multipleOf(0.01, "Use at most 2 decimals."),
    ),
  location: z.string().trim().min(1, "Location is required.").max(100, "Use at most 100 characters."),
  images: z
    .array(z.custom<ListingImage>())
    .min(1, "Add at least one image.")
    .max(MAX_IMAGES, `Use at most ${MAX_IMAGES} images.`),
});

const MY_LISTINGS = "/dashboard/seller/listings";

// Creates a listing, or edits the given one.
export function ListingForm({
  listing,
  categories,
}: {
  listing?: Listing;
  categories: { _id: string; name: string }[];
}) {
  const router = useRouter();
  const { errors, showErrors, clearError } = useFormErrors();
  const [images, setImages] = useState<ListingImage[]>(listing?.images.map((src) => ({ src })) ?? []);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = listingSchema.safeParse({ ...Object.fromEntries(new FormData(form)), images });
    if (!result.success) return showErrors(form, result.error.issues);

    setPending(true);
    try {
      const urls = await Promise.all(
        images.map(({ src, file }) => (file ? uploadImage("listing-image", file) : src)),
      );
      setImages(urls.map((src) => ({ src }))); // a second try does not upload them again
      const { status } = await api<Pick<Listing, "status">>(
        listing ? `/listings/${listing._id}` : "/listings",
        listing ? "PATCH" : "POST",
        { ...result.data, images: urls },
      );
      toast.success(status === "pending" ? "Listing sent for approval." : "Listing saved.");
      router.push(MY_LISTINGS);
    } catch (err) {
      if (err instanceof ApiError && err.details.length) {
        showErrors(form, err.details.map(({ field, message }) => ({ path: [field.split(".")[0]], message })));
      }
      toast.error(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate className="space-y-6">
      <div className="grid gap-8 lg:grid-cols-2">
        <FieldGroup>
          <TextField name="title" label="Title" defaultValue={listing?.title} error={errors.title} />
          <TextField
            multiline
            name="description"
            label="Description"
            rows={6}
            defaultValue={listing?.description}
            error={errors.description}
          />
          <SelectField
            name="categoryId"
            label="Category"
            defaultValue={listing?.category._id ?? ""}
            error={errors.categoryId}
          >
            <NativeSelectOption value="">Choose a category</NativeSelectOption>
            {categories.map(({ _id, name }) => (
              <NativeSelectOption key={_id} value={_id}>
                {name}
              </NativeSelectOption>
            ))}
          </SelectField>
          <SelectField
            name="condition"
            label="Condition"
            defaultValue={listing?.condition ?? ""}
            error={errors.condition}
          >
            <NativeSelectOption value="">Choose a condition</NativeSelectOption>
            {Object.entries(CONDITIONS).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </SelectField>
        </FieldGroup>
        <FieldGroup>
          <TextField
            name="price"
            label="Price (BDT)"
            type="number"
            min={100}
            step="0.01"
            defaultValue={listing?.price}
            error={errors.price}
          />
          <TextField
            name="location"
            label="Location"
            placeholder="Dhanmondi, Dhaka"
            defaultValue={listing?.location}
            error={errors.location}
          />
          <ImagesField images={images} onChange={setImages} error={errors.images} />
        </FieldGroup>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending && <Spinner />}
          {listing ? "Save changes" : "Create listing"}
        </Button>
        <Button asChild variant="outline">
          <Link href={MY_LISTINGS}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
