import type { NextConfig } from "next";

// Photos uploaded in the admin are served by the API under /uploads/. Let next/image resize them.
const apiUrl = process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL) : null;

/**
 * PAGES_PREVIEW=1 builds the public pages for the GitHub Pages preview (see .github/workflows/pages.yml):
 * served under /<repo> with no API and no image optimizer, and kept out of search engines.
 */
const preview = process.env.PAGES_PREVIEW === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Nobody may frame the site (clickjacking). Razorpay Checkout opens its own frame inside our page, which is unaffected.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone, used by the Docker image (deploy/).
  output: preview ? undefined : "standalone",
  basePath,
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    ...(preview ? { loader: "custom" as const, loaderFile: "./src/lib/pages-image-loader.ts" } : {}),
    formats: ["image/avif", "image/webp"],
    remotePatterns: apiUrl
      ? [{ protocol: apiUrl.protocol.replace(":", "") as "http" | "https", hostname: apiUrl.hostname, port: apiUrl.port, pathname: "/uploads/**" }]
      : [],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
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
