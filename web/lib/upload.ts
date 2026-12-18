import { z } from "zod";
import { api, ApiError } from "@/lib/api";

// Validates a file from an image field: one must be chosen, JPG or PNG, at most 5 MB.
// An empty file field gives a file of 0 bytes, which is why min(1) means "nothing chosen".
export const imageSchema = z
  .file()
  .min(1, "Choose an image.")
  .mime(["image/jpeg", "image/png"], "Choose a JPG or PNG image.")
  .max(5 * 1024 * 1024, "The image can be at most 5 MB.");

// Validates an image field that may stay empty: no file becomes undefined, any other file is checked
// with imageSchema.
export const optionalImageSchema = z.preprocess(
  (file) => (file instanceof File && !file.size ? undefined : file),
  imageSchema.optional(),
);

// Uploads straight to Cloudinary with fields signed by our API, and returns the image URL.
export async function uploadImage(
  kind: "listing-image" | "profile-image" | "category-image",
  file: File,
): Promise<string> {
  const { uploadUrl, fields } = await api<{ uploadUrl: string; fields: Record<string, string> }>(
    "/uploads/sign",
    "POST",
    { kind, contentType: file.type, size: file.size },
  );

  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  form.append("file", file);

  const res = await fetch(uploadUrl, { method: "POST", body: form }).catch(() => null);
  if (!res?.ok) throw new ApiError("The image could not be uploaded.", "ERR_UPLOAD_FAILED");
  return (await res.json()).secure_url;
}
