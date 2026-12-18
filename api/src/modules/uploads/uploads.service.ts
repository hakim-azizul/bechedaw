import { createHash, randomUUID } from "node:crypto";
import { env } from "../../config/env.js";
import { HttpError } from "../../middleware/errors.js";
import type { User } from "../users/users.model.js";
import type { SignInput } from "./uploads.validation.js";

const MAX_BYTES = 5 * 1024 * 1024;
const FORMATS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "application/pdf": "pdf" };

// `type` is Cloudinary's access mode: "upload" files are public, "authenticated" files are private.
const KINDS = {
  "listing-image": { folder: "bechedaw/listings", formats: ["jpg", "png"], type: "upload" },
  "profile-image": { folder: "bechedaw/profiles", formats: ["jpg", "png"], type: "upload" },
  "category-image": { folder: "bechedaw/categories", formats: ["jpg", "png"], type: "upload" },
  "nid-document": { folder: "bechedaw/documents", formats: ["jpg", "png", "pdf"], type: "authenticated" },
} as const;

const uploadUrl = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`;

type ImageKind = Exclude<SignInput["kind"], "nid-document">;

const tooLarge = () => new HttpError(422, "ERR_UPLOAD_SIZE", "The file can be at most 5 MB.");

// Returns the form fields the browser must send to Cloudinary together with the file.
export function signUpload({ kind, contentType, size }: SignInput, user: User) {
  const { folder, formats, type } = KINDS[kind];

  if (kind === "category-image" && user.role !== "admin") {
    throw new HttpError(403, "ERR_ROLE_FORBIDDEN", "Only admins can upload category images.");
  }
  if (!formats.some((format) => format === FORMATS[contentType])) {
    throw new HttpError(422, "ERR_UPLOAD_TYPE", `Allowed file types: ${formats.join(", ")}.`);
  }
  if (size > MAX_BYTES) throw tooLarge();

  // Cloudinary accepts exactly these values for one hour; changing any of them breaks the signature.
  const params = {
    allowed_formats: formats.join(","),
    overwrite: "false", // a saved image cannot be swapped for another one later
    public_id: `${folder}/${randomUUID()}`,
    type,
  };
  return { uploadUrl, fields: sign(params) };
}

// Adds what Cloudinary needs to trust the upload. The signature covers every parameter, with the
// names in alphabetical order.
function sign(params: Record<string, string>): Record<string, string> {
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const text = Object.entries(signed)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([name, value]) => `${name}=${value}`)
    .join("&");
  const signature = createHash("sha256").update(text + env.CLOUDINARY_API_SECRET).digest("hex");
  return { ...signed, signature, api_key: env.CLOUDINARY_API_KEY };
}

// For the seed scripts: Cloudinary fetches the image itself. An existing publicId is not uploaded
// again; Cloudinary then answers with the file it already has.
export async function uploadFromUrl(file: string, publicId: string): Promise<string> {
  const fields = sign({ overwrite: "false", public_id: publicId });
  const res = await fetch(uploadUrl, { method: "POST", body: new URLSearchParams({ ...fields, file }) });
  const image = (await res.json()) as { secure_url?: string; error?: { message: string } };
  if (!image.secure_url) throw new Error(`Cloudinary: ${image.error?.message ?? res.status}`);
  return image.secure_url;
}

// Checks an image URL before it is saved, and returns Cloudinary's own URL for it.
// The size sent to signUpload is only a claim, so the real size is read from Cloudinary here.
export async function verifyImage(kind: ImageKind, url: string, field: string): Promise<string> {
  const invalid = () =>
    new HttpError(422, "ERR_VALIDATION", "Please upload the image again.", [
      { field, code: "INVALID_IMAGE", message: "This is not an image uploaded to Bechedaw." },
    ]);

  const base = `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/`;
  if (!url.startsWith(base)) throw invalid();
  const [, folder, id] = url.slice(base.length).match(/^v\d+\/(.+)\/([a-z0-9-]+)\.(?:jpg|png)$/) ?? [];
  if (folder !== KINDS[kind].folder) throw invalid();

  const image = await findFile("upload", `${folder}/${id}`);
  if (!image) throw invalid();
  return image.secure_url;
}

// Checks an uploaded identity document and returns the name to store, such as
// "bechedaw/documents/<id>.pdf". This is not a link: only documentLink can open the file.
export async function verifyDocument(publicId: string): Promise<string> {
  const isOurs = /^bechedaw\/documents\/[a-z0-9-]+$/.test(publicId);
  const file = isOurs && (await findFile("authenticated", publicId));
  if (file) return `${publicId}.${file.format}`;

  throw new HttpError(422, "ERR_UPLOAD_TYPE", "Please upload the document again.");
}

// A link to a private document that works for 5 minutes.
export function documentLink(name: string) {
  const [publicId = "", format = ""] = name.split(".");
  const expiresAt = Math.floor(Date.now() / 1000) + 5 * 60;
  const params = sign({
    expires_at: String(expiresAt),
    format,
    public_id: publicId,
    type: "authenticated",
  });
  const url = uploadUrl.replace(/upload$/, "download") + "?" + new URLSearchParams(params);
  return { url, expiresAt: new Date(expiresAt * 1000) };
}

// Asks Cloudinary for the details of a file, or returns null when it does not exist.
async function findFile(type: "upload" | "authenticated", publicId: string) {
  const login = Buffer.from(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`).toString("base64");
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/${type}/${publicId}`,
    { headers: { Authorization: `Basic ${login}` }, signal: AbortSignal.timeout(10_000) },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Cloudinary answered ${res.status}`);

  const file = (await res.json()) as { bytes: number; format: string; secure_url: string };
  if (file.bytes > MAX_BYTES) throw tooLarge();
  return file;
}
