"use client";

import { InfoIcon, ShoppingBagIcon, StoreIcon } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { RadioGroup } from "radix-ui";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth-layout";
import { ImageField } from "@/components/image-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useFormErrors } from "@/hooks/use-form-errors";
import { api, ApiError, errorMessage, register } from "@/lib/api";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";
import { registerFormSchema } from "./register-schema";

type Intent = "buy" | "sell";

export function RegisterForm({ defaultIntent }: { defaultIntent: Intent }) {
  const router = useRouter();
  const [intent, setIntent] = useState<Intent>(defaultIntent);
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
        className: "toast-sticky",
        action: { label: "Add it now", onClick: () => router.push("/dashboard/user/profile") },
      });
    }
  }

  return (
    <AuthLayout
      variant={intent}
      title="Create your account"
      text="Join the marketplace for pre-owned goods."
      top={<IntentToggle value={intent} onChange={setIntent} />}
    >
      <form onSubmit={handleSubmit} onChange={clearError} noValidate>
        <input type="hidden" name="intent" value={intent} />
        <FieldGroup>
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
    </AuthLayout>
  );
}

const intents = [
  { value: "buy", label: "I want to buy", icon: ShoppingBagIcon },
  { value: "sell", label: "I want to sell", icon: StoreIcon },
] as const;

// Buy / Sell segmented toggle: a radio group, so arrow keys move between the two. The white pill slides
// to the chosen side (Motion skips the slide with "reduce motion" on).
function IntentToggle({ value, onChange }: { value: Intent; onChange: (value: Intent) => void }) {
  return (
    <RadioGroup.Root
      aria-label="What do you want to do?"
      value={value}
      onValueChange={(next) => onChange(next as Intent)}
      className="grid grid-cols-2 rounded-lg bg-muted p-1 text-sm font-medium"
    >
      {intents.map(({ value: option, label, icon: Icon }) => (
        <RadioGroup.Item
          key={option}
          value={option}
          className="relative flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:text-foreground"
        >
          {value === option && (
            <motion.span layoutId="intent-pill" className="absolute inset-0 rounded-md bg-card shadow-card" />
          )}
          <Icon
            aria-hidden
            className={cn("relative size-4", value === option && (option === "buy" ? "text-teal-ink" : "text-brand-accent-strong"))}
          />
          <span className="relative">{label}</span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
