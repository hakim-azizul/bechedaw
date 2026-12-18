"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { errorMessage, login } from "@/lib/api";
import { afterLogin } from "@/lib/redirects";

export function LoginForm({ next }: { next: string | null }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const user = await login({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      toast.success("You are logged in.");
      router.replace(afterLogin(user, next));
      router.refresh(); // the navbar is rendered on the server, so it needs to know
    } catch (err) {
      setError(errorMessage(err)); // stays on the page; the toast disappears
      toast.error(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </Field>
        <FieldError>{error}</FieldError>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner />}
          Log in
        </Button>
      </FieldGroup>
    </form>
  );
}
