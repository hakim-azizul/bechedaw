import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Public pages are open to search engines; private and payment pages are not.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/checkout", "/payment", "/api"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
