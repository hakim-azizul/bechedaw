"use client";

import { ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import imageLoader from "@/lib/image-loader";
import { cn } from "@/lib/utils";

// File field for one image, with a preview of the chosen file, or of the current image until then.
export function ImageField({
  name,
  label,
  error,
  current,
  previewClassName = "size-14 rounded-full",
}: {
  name: string;
  label: string;
  error?: string;
  current?: string | null;
  previewClassName?: string;
}) {
  const [preview, setPreview] = useState("");

  const shown = preview || (current && imageLoader({ src: current, width: 256 }));

  // Frees the browser's copy of the previous file.
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden bg-secondary text-muted-foreground",
            previewClassName,
          )}
        >
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local file or an already small image
            <img src={shown} alt="" className="size-full object-cover" />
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
