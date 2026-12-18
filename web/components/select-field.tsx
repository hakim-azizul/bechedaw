import type { ComponentProps } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/native-select";

// Labelled select with its error message. The options are the children.
export function SelectField({
  name,
  label,
  error,
  ...props
}: { name: string; label: string; error?: string } & Omit<ComponentProps<typeof NativeSelect>, "name">) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <NativeSelect
        id={name}
        name={name}
        className="w-full"
        aria-invalid={!!error}
        aria-describedby={`${name}-note`}
        {...props}
      />
      <div id={`${name}-note`} className="empty:hidden">
        {error && <FieldError>{error}</FieldError>}
      </div>
    </Field>
  );
}
