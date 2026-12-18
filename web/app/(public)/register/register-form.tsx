"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ImageField } from "@/components/image-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api, ApiError, errorMessage, register } from "@/lib/api";
import { uploadImage } from "@/lib/upload";
import { registerFormSchema } from "./register-schema";

export function RegisterForm({ defaultIntent }: { defaultIntent: "buy" | "sell" }) {
  const router = useRouter();
  const [intent, setIntent] = useState<string>(defaultIntent);
  const { errors, showErrors, clearError } = useFormErrors();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = registerFormSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    const { profileImage, ...account } = result.data;
    setPending(true);
    try {
      const { role } = await register(account);
      await saveProfileImage(profileImage);
      router.replace(`/dashboard/${role}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.code === "ERR_EMAIL_EXISTS") {
        showErrors(form, [{ path: ["email"], message: err.message }]);
      }
      toast.error(errorMessage(err));
      setPending(false);
    }
  }

  // The account exists at this point, so a failed upload must not stop the registration (Q-91).
  async function saveProfileImage(file: File) {
    try {
      await api("/users/me", "PATCH", { profileImage: await uploadImage("profile-image", file) });
      toast.success("Welcome to Bechedaw! Your account is ready.");
    } catch (err) {
      toast.error("Your account is ready, but the profile image was not saved.", {
        description: errorMessage(err),
        duration: Infinity,
        action: { label: "Add it now", onClick: () => router.push("/dashboard/user/profile") },
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <FieldSet>
          <FieldLegend variant="label">What do you want to do?</FieldLegend>
          <RadioGroup name="intent" value={intent} onValueChange={setIntent} className="grid-cols-2">
            <IntentOption value="buy" title="Buy" text="Find and order pre-owned goods" />
            <IntentOption value="sell" title="Sell" text="Also sell, after admin approval" />
          </RadioGroup>
        </FieldSet>
        <TextField name="name" label="Full name" autoComplete="name" error={errors.name} />
        <TextField name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 6 characters, with an uppercase and a lowercase letter."
          error={errors.password}
        />
        {intent === "sell" && (
          <TextField
            name="businessName"
            label="Business name"
            autoComplete="organization"
            error={errors.businessName}
          />
        )}
        <ImageField name="profileImage" label="Profile image" error={errors.profileImage} />
        <Button type="submit" disabled={pending}>
          {pending && <Spinner />}
          Create account
        </Button>
      </FieldGroup>
    </form>
  );
}

function IntentOption({ value, title, text }: { value: string; title: string; text: string }) {
  return (
    <FieldLabel htmlFor={value}>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>{title}</FieldTitle>
          <FieldDescription>{text}</FieldDescription>
        </FieldContent>
        <RadioGroupItem value={value} id={value} />
      </Field>
    </FieldLabel>
  );
}
