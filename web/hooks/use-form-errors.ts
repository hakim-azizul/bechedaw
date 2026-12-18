import { useState, type FormEvent } from "react";

type Issue = { path: PropertyKey[]; message: string };

// Error messages per field name, for forms that are checked with a Zod schema.
export function useFormErrors() {
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  // Shows the first message of each field and moves the focus to the first wrong one.
  function showErrors(form: HTMLFormElement, issues: Issue[]) {
    const found: Record<string, string> = {};
    for (const { path, message } of issues) found[String(path[0])] ??= message;
    setErrors(found);
    form.querySelector<HTMLElement>(Object.keys(found).map((name) => `[name="${name}"]`).join())?.focus();
  }

  // Goes on the form's onChange: the message disappears when the user corrects the field.
  function clearError(event: FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  }

  return { errors, showErrors, clearError };
}
