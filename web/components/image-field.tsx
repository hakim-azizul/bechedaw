"use client";

import { ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

// File field for one image, with a preview of the chosen file.
export function ImageField({ name, label, error }: { name: string; label: string; error?: string }) {
  const [preview, setPreview] = useState("");

  // Frees the browser's copy of the previous file.
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <div className="flex items-center gap-3">
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-muted-foreground">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local file, nothing to optimize
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            <ImageIcon className="size-6" aria-hidden />
          )}
        </div>
        <Input
          id={name}
          name={name}
          type="file"
          accept="image/jpeg,image/png"
          aria-invalid={!!error}
          aria-describedby={`${name}-note`}
          className="pt-1.5"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview(file?.type.startsWith("image/") ? URL.createObjectURL(file) : "");
          }}
        />
      </div>
      <div id={`${name}-note`}>
        {error ? (
          <FieldError>{error}</FieldError>
        ) : (
          <FieldDescription>JPG or PNG, at most 5 MB.</FieldDescription>
        )}
      </div>
    </Field>
  );
}
