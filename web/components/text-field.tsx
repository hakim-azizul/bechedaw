import type { ComponentProps } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props = { name: string; label: string; hint?: string; error?: string };

// Labelled input with its hint or error message. `multiline` gives a textarea.
export function TextField({
  name,
  label,
  hint,
  error,
  multiline,
  ...props
}: Props &
  (
    | ({ multiline?: false } & ComponentProps<typeof Input>)
    | ({ multiline: true } & ComponentProps<typeof Textarea>)
  )) {
  const shared = { id: name, name, "aria-invalid": !!error, "aria-describedby": `${name}-note` };

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      {multiline ? (
        <Textarea {...shared} {...(props as ComponentProps<typeof Textarea>)} />
      ) : (
        <Input {...shared} {...(props as ComponentProps<typeof Input>)} />
      )}
      <div id={`${name}-note`} className="empty:hidden">
        {error ? <FieldError>{error}</FieldError> : hint && <FieldDescription>{hint}</FieldDescription>}
      </div>
    </Field>
  );
}
