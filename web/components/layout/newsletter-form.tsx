"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

// UI only (FR-PAGE-02): nothing is sent or stored.
export function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setSubmitted(true);
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field>
        <FieldLabel htmlFor="newsletter-email">Newsletter</FieldLabel>
        <div className="flex gap-2">
          <Input id="newsletter-email" type="email" required placeholder="you@example.com" />
          <Button type="submit">Subscribe</Button>
        </div>
      </Field>
      <p role="status" className="mt-2 text-sm text-success">
        {submitted && "Thanks! Our newsletter is coming soon."}
      </p>
    </form>
  );
}
