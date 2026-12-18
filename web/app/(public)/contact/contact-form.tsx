"use client";

import type { FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useFormErrors } from "@/hooks/use-form-errors";

// Validates the contact form: every field is required, the email must look like one, and the
// message needs at least 10 characters, so it says something.
const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100, "Use at most 100 characters."),
  email: z.email("Enter a valid email."),
  message: z
    .string()
    .trim()
    .min(10, "Use at least 10 characters.")
    .max(1000, "Use at most 1000 characters."),
});

// UI only (Q-33): the message is checked, but nothing is sent or stored.
export function ContactForm() {
  const { errors, showErrors, clearError } = useFormErrors();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = contactSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    form.reset();
    toast.success("Thanks for your message!", {
      description: "This is a demo project, so the message is not really sent.",
    });
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <TextField name="name" label="Name" autoComplete="name" error={errors.name} />
        <TextField name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
        <TextField multiline name="message" label="Message" error={errors.message} />
        <Button type="submit" className="sm:self-start">
          Send message
        </Button>
      </FieldGroup>
    </form>
  );
}
