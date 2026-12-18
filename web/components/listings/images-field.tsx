"use client";

import { XIcon } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import imageLoader from "@/lib/image-loader";
import { imageSchema } from "@/lib/upload";

// `file` is set for a new image, until it is uploaded. `src` is then the browser's own copy of it.
export type ListingImage = { src: string; file?: File };

export const MAX_IMAGES = 5;

// Several images with previews. New files are added to the ones already there.
export function ImagesField({
  images,
  onChange,
  error,
}: {
  images: ListingImage[];
  onChange: (images: ListingImage[]) => void;
  error?: string;
}) {
  const [fileError, setFileError] = useState("");

  function addFiles({ target }: ChangeEvent<HTMLInputElement>) {
    const files = [...(target.files ?? [])];
    target.value = ""; // so the same file can be chosen again after removing it
    const problems = files.flatMap((file) => {
      const { error } = imageSchema.safeParse(file);
      return error ? `${file.name}: ${error.issues[0].message}` : [];
    });
    const valid = files.filter((file) => imageSchema.safeParse(file).success);
    if (images.length + valid.length > MAX_IMAGES) problems.push(`Use at most ${MAX_IMAGES} images.`);

    setFileError(problems.join(" "));
    onChange([
      ...images,
      ...valid.slice(0, MAX_IMAGES - images.length).map((file) => ({ src: URL.createObjectURL(file), file })),
    ]);
  }

  function remove(image: ListingImage) {
    if (image.file) URL.revokeObjectURL(image.src);
    setFileError("");
    onChange(images.filter((other) => other !== image));
  }

  const message = fileError || error;

  return (
    <Field data-invalid={!!message}>
      <FieldLabel htmlFor="images">Images</FieldLabel>
      <Input
        id="images"
        name="images"
        type="file"
        multiple
        accept="image/jpeg,image/png"
        aria-invalid={!!message}
        aria-describedby="images-note"
        className="pt-1.5"
        onChange={addFiles}
      />
      <div id="images-note">
        {message ? (
          <FieldError className="wrap-anywhere">{message}</FieldError>
        ) : (
          <FieldDescription>
            1 to {MAX_IMAGES} images, JPG or PNG, at most 5 MB each. The first one is shown on the card.
          </FieldDescription>
        )}
      </div>
      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <li key={image.src} className="relative aspect-[4/3] overflow-hidden rounded-md border bg-secondary">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local file or an already small image */}
              <img
                src={image.file ? image.src : imageLoader({ src: image.src, width: 384 })}
                alt={`Image ${index + 1}`}
                className="size-full object-cover"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`Remove image ${index + 1}`}
                className="absolute top-1.5 right-1.5 size-8"
                onClick={() => remove(image)}
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}
