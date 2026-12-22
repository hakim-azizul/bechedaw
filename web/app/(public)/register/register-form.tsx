"use client";

import { InfoIcon, ShoppingBagIcon, StoreIcon, type LucideIcon } from "lucide-react";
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
          <RadioGroup name="intent" value={intent} onValueChange={setIntent} className="sm:grid-cols-2">
            <IntentOption
              value="buy"
              icon={ShoppingBagIcon}
              label="I want to buy"
              title="Find pre-loved treasures"
              text="Shop verified second-hand deals near you, and pay securely."
            />
            <IntentOption
              value="sell"
              icon={StoreIcon}
              label="I want to sell"
              title="Turn your extras into cash"
              text="List what you no longer need and reach buyers across Bangladesh."
            />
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
          <>
            <TextField
              name="businessName"
              label="Business name"
              autoComplete="organization"
              error={errors.businessName}
            />
            <p className="flex gap-2 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
              <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              An admin approves every seller before they can list. After signing up, upload your NID or a business
              document on your seller status page. You can shop while you wait.
            </p>
          </>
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

// A large selectable card. The selected one gets a green border.
function IntentOption({
  value,
  icon: Icon,
  label,
  title,
  text,
}: {
  value: string;
  icon: LucideIcon;
  label: string;
  title: string;
  text: string;
}) {
  return (
    <FieldLabel
      htmlFor={value}
      className="bg-card has-data-checked:border-primary has-data-checked:ring-1 has-data-checked:ring-primary"
    >
      <Field className="gap-3 p-4!">
        <div className="flex items-center justify-between">
          <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary">
            <Icon aria-hidden className="size-5" />
          </span>
          <RadioGroupItem value={value} id={value} />
        </div>
        <FieldContent>
          <FieldTitle className="text-base">{label}</FieldTitle>
          <span className="font-medium text-brand-accent-strong">{title}</span>
          <FieldDescription>{text}</FieldDescription>
        </FieldContent>
      </Field>
    </FieldLabel>
  );
}
