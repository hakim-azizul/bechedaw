import { z } from "zod";
import { api, ApiError } from "@/lib/api";

// Validates a chosen JPG or PNG image of at most 5 MB; an empty file field gives 0 bytes.
export const imageSchema = z
  .file()
  .min(1, "Choose an image.")
  .mime(["image/jpeg", "image/png"], "Choose a JPG or PNG image.")
  .max(5 * 1024 * 1024, "The image can be at most 5 MB.");

// Validates an identity document: like an image, but a PDF is fine too.
export const documentSchema = z
  .file()
  .min(1, "Choose a file.")
  .mime(["image/jpeg", "image/png", "application/pdf"], "Choose a JPG, PNG or PDF file.")
  .max(5 * 1024 * 1024, "The file can be at most 5 MB.");

// Validates a file field that may stay empty: no file becomes undefined.
const emptyToUndefined = (file: unknown) => (file instanceof File && !file.size ? undefined : file);
export const optionalImageSchema = z.preprocess(emptyToUndefined, imageSchema.optional());
export const optionalDocumentSchema = z.preprocess(emptyToUndefined, documentSchema.optional());

// Returns the public URL of the uploaded image.
export async function uploadImage(kind: "listing-image" | "profile-image" | "category-image", file: File) {
  return (await upload(kind, file)).secure_url;
}

// A document is private, so this returns its name, which opens nothing (docs/api/uploads.md).
export async function uploadDocument(file: File) {
  return (await upload("nid-document", file)).public_id;
}

// Uploads straight to Cloudinary with fields signed by our API.
async function upload(kind: string, file: File): Promise<{ secure_url: string; public_id: string }> {
  const { uploadUrl, fields } = await api<{ uploadUrl: string; fields: Record<string, string> }>(
    "/uploads/sign",
    "POST",
    { kind, contentType: file.type, size: file.size },
  );

  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  form.append("file", file);

  const res = await fetch(uploadUrl, { method: "POST", body: form }).catch(() => null);
  if (!res?.ok) throw new ApiError("The file could not be uploaded.", "ERR_UPLOAD_FAILED");
  return res.json();
}
