// Used by every next/image. Cloudinary makes the smaller versions, so Vercel's image quota is not used.
// Other images, such as our own files in public/, are served as they are.
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return src.replace(
    /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/,
    `$1f_auto,q_auto,c_limit,w_${width}/`,
  );
}
