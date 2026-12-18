import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts" },
  // Vercel keeps the build cache between deployments, and the live site once got an old globals.css
  // without our colors. A build takes seconds, so it always starts fresh.
  experimental: { turbopackFileSystemCacheForBuild: false },
  // Auth goes through the web domain, so the login cookie belongs to this site (Q-83).
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL}/api/auth/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
