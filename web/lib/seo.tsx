import type { Metadata } from "next";

// The live address. Canonical URLs, share tags, the sitemap and JSON-LD are all built from it.
export const SITE_URL = "https://bechedaw-kappa.vercel.app";
export const SITE_NAME = "Bechedaw.com";

// The default share image, drawn by app/opengraph-image.tsx. A page that sets its own share tags must
// name it, because Next.js replaces the whole openGraph object of the layout.
export const DEFAULT_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Bechedaw.com: give good things a second home",
};

// Title, description, canonical URL and share tags of one public page, with the default image unless
// the page has its own photo.
export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const images = [image ? { url: image, alt: title } : DEFAULT_IMAGE];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_BD", title, description, url: path, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// A description of at most 160 characters, which is about what a search result shows.
export function shorten(text: string, max = 160) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

// For private and utility pages: search engines do not list them.
export const noIndex: Metadata["robots"] = { index: false, follow: false };

// Structured data for search engines. "<" is escaped, so text from a listing cannot close the script tag.
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

// The trail from the home page to this page, as a schema.org BreadcrumbList.
export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: SITE_URL + path,
    })),
  };
}
