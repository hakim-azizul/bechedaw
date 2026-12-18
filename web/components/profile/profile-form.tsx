"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { ImageField } from "@/components/image-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api, errorMessage } from "@/lib/api";
import type { Session } from "@/lib/session";
import { optionalImageSchema, uploadImage } from "@/lib/upload";

export type Profile = {
  name: string;
  email: string;
  profileImage: string | null;
  phone: string | null;
  address: string | null;
  role: Session["role"];
  businessName: string | null;
  businessDescription: string | null;
};

// Validates the profile form of buyers and admins. Only the name is required; an empty phone or
// address is sent as "", which clears it. The image is optional, because the current one can stay.
const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100, "Use at most 100 characters."),
  phone: z.string().trim().max(20, "Use at most 20 characters."),
  address: z.string().trim().max(200, "Use at most 200 characters."),
  profileImage: optionalImageSchema,
});

// Validates the profile form of sellers: everything above, plus the business fields.
const sellerProfileSchema = profileSchema.extend({
  businessName: z
    .string()
    .trim()
    .min(1, "Business name is required.")
    .max(100, "Use at most 100 characters."),
  businessDescription: z.string().trim().max(1000, "Use at most 1000 characters."),
});

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { errors, showErrors, clearError } = useFormErrors();
  const [pending, setPending] = useState(false);
  const isSeller = profile.role === "seller";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const schema = isSeller ? sellerProfileSchema : profileSchema;
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    const { profileImage, ...fields } = result.data;
    setPending(true);
    try {
      // Without a new file the image is left out, so the current one stays.
      const body = profileImage
        ? { ...fields, profileImage: await uploadImage("profile-image", profileImage) }
        : fields;
      await api("/users/me", "PATCH", body);
      toast.success("Profile saved.");
      router.refresh(); // the name and image are also in the sidebar and header
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <FieldSet>
          <FieldLegend>Personal details</FieldLegend>
          {/* The key empties the file field once the new image is saved. */}
          <ImageField
            key={profile.profileImage}
            name="profileImage"
            label="Profile image"
            current={profile.profileImage}
            error={errors.profileImage}
          />
          <TextField
            name="name"
            label="Full name"
            autoComplete="name"
            defaultValue={profile.name}
            error={errors.name}
          />
          <TextField
            name="email"
            label="Email"
            value={profile.email}
            disabled
            hint="The email cannot be changed."
          />
          <TextField
            name="phone"
            label="Phone (optional)"
            type="tel"
            autoComplete="tel"
            defaultValue={profile.phone ?? ""}
            error={errors.phone}
          />
          <TextField
            name="address"
            label="Address (optional)"
            autoComplete="street-address"
            defaultValue={profile.address ?? ""}
            error={errors.address}
          />
        </FieldSet>
        {isSeller && (
          <FieldSet>
            <FieldLegend>Business details</FieldLegend>
            <TextField
              name="businessName"
              label="Business name"
              autoComplete="organization"
              defaultValue={profile.businessName ?? ""}
              error={errors.businessName}
            />
            <TextField
              multiline
              name="businessDescription"
              label="Business description (optional)"
              defaultValue={profile.businessDescription ?? ""}
              error={errors.businessDescription}
            />
          </FieldSet>
        )}
        <Button type="submit" disabled={pending} className="sm:self-start">
          {pending && <Spinner />}
          Save changes
        </Button>
      </FieldGroup>
    </form>
  );
}
