"use client";

import { motion } from "motion/react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useFormErrors } from "@/hooks/use-form-errors";

const SUBJECTS = { order: "Order", listing: "Listing", selling: "Selling", other: "Other" };

// Validates the contact form: every field is required, the email must look like one, the subject must
// be one of the four in the list, and the message needs at least 10 characters, so it says something.
const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100, "Use at most 100 characters."),
  email: z.email("Enter a valid email."),
  subject: z.enum(["order", "listing", "selling", "other"], "Choose a subject."),
  message: z
    .string()
    .trim()
    .min(10, "Use at least 10 characters.")
    .max(1000, "Use at most 1000 characters."),
});

// As a ref: moves focus to the thank-you heading, so a screen reader announces it.
const focusNow = (element: HTMLElement | null) => element?.focus();

// UI only (Q-33): the message is checked, but nothing is sent or stored.
export function ContactForm() {
  const { errors, showErrors, clearError } = useFormErrors();
  const [sentBy, setSentBy] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = contactSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) return showErrors(form, result.error.issues);

    setSentBy(result.data.name);
    toast.success("Thanks for your message!", {
      description: "This is a demo project, so the message is not really sent.",
    });
  }

  if (sentBy) {
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <motion.svg
          viewBox="0 0 52 52"
          className="size-20 text-success"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.4, visualDuration: 0.4 }}
          aria-hidden
        >
          <circle cx="26" cy="26" r="25" className="fill-secondary" />
          <motion.path
            d="M15 27l7 7 15-15"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, delay: 0.15, ease: "easeOut" }}
          />
        </motion.svg>
        <h2 ref={focusNow} tabIndex={-1} className="text-h3 outline-none">
          Thanks, {sentBy}!
        </h2>
        <p className="max-w-sm text-muted-foreground">
          We would usually reply within a day. This is a demo project, so the message was not really sent.
        </p>
        <Button variant="outline" onClick={() => setSentBy(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} onChange={clearError} noValidate>
      <FieldGroup>
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField name="name" label="Name" autoComplete="name" error={errors.name} />
          <TextField name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
        </div>
        <SelectField name="subject" label="Subject" defaultValue="" error={errors.subject}>
          <option value="" disabled>
            Choose a subject
          </option>
          {Object.entries(SUBJECTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField multiline name="message" label="Message" error={errors.message} />
        <Button type="submit" className="sm:self-start">
          Send message
        </Button>
      </FieldGroup>
    </form>
  );
}
