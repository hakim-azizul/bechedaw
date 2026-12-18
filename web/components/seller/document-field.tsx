import { TextField } from "@/components/text-field";

// File field for the identity document.
export function DocumentField({ name, label, hint, error }: { name: string; label: string; hint?: string; error?: string }) {
  return (
    <TextField
      name={name}
      label={label}
      type="file"
      accept="image/jpeg,image/png,application/pdf"
      className="pt-1.5"
      hint={`JPG, PNG or PDF, at most 5 MB. Only our admins can open it.${hint ? ` ${hint}` : ""}`}
      error={error}
    />
  );
}
