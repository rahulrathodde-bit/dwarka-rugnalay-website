import type { NextConfig } from "next";
import { slugs } from "./src/lib/routes";

const dev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  // Static pages carry Next.js inline bootstrap scripts, so a nonce is not possible without
  // rendering every page on demand.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-src https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const pages = Object.values(slugs).filter(Boolean);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: { globalNotFound: true, turbopackPluginRuntimeStrategy: "workerThreads" },
  images: { formats: ["image/avif", "image/webp"] },
  // English lives at the root ("/about"). Hindi and Marathi use "/hi" and "/mr".
  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      ...pages.map((page) => ({ source: `/${page}`, destination: `/en/${page}` })),
    ];
  },
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
