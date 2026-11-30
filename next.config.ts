import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.PORTFOLIO_ADMIN_PREVIEW === "1" && {
    distDir: ".portfolio-admin/preview/build",
    typescript: { tsconfigPath: ".portfolio-admin/preview/tsconfig.json" },
  }),
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: { root: process.cwd() },
  images: { formats: ["image/avif", "image/webp"] },
  outputFileTracingIncludes: { "/**": ["./src/data/project-images/*.webp"] },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async headers() {
    return [{
      source: "/admin/:path*",
      headers: [
        { key: "Cache-Control", value: "private, no-store" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    }];
  },
};

export default nextConfig;
