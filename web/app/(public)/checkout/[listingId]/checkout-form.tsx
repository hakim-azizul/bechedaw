"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { z } from "zod";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useCheckout } from "@/hooks/use-checkout";
import { useFormErrors } from "@/hooks/use-form-errors";

// Validates where to send the order, with the same limits as the API (api/src/modules/orders).
// - phone: digits, spaces and "-", with an optional "+" in front
const deliverySchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100, "Use at most 100 characters."),
  phone: z
    .string()
    .trim()
    .min(1, "Phone is required.")
    .regex(/^\+?[\d\s-]{6,19}$/, "Enter a valid phone number."),
  shippingAddress: z.string().trim().min(1, "Address is required.").max(200, "Use at most 200 characters."),
});

export function CheckoutForm({
  listingId,
  defaults,
}: {
  listingId: string;
  defaults: { name: string; phone: string | null; shippingAddress: string | null };
}) {
  const { errors, showErrors, clearError } = useFormErrors();
  const { pending, pay } = useCheckout();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = deliverySchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    const { shippingAddress, ...buyerContact } = result.data;
    pay({ listingId, shippingAddress, buyerContact });
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate className="space-y-6">
      <FieldGroup>
        <TextField name="name" label="Full name" autoComplete="name" defaultValue={defaults.name} error={errors.name} />
        <TextField
          name="phone"
          label="Phone"
          type="tel"
          autoComplete="tel"
          hint="The seller uses it to arrange the delivery."
          defaultValue={defaults.phone ?? ""}
          error={errors.phone}
        />
        <TextField
          multiline
          name="shippingAddress"
          label="Delivery address"
          rows={3}
          autoComplete="street-address"
          defaultValue={defaults.shippingAddress ?? ""}
          error={errors.shippingAddress}
        />
      </FieldGroup>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner />}
          {pending ? "Redirecting to secure checkout..." : "Pay with Stripe"}
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href={`/listings/${listingId}`}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
