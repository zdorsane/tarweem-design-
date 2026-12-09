import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  // www and the old *.vercel.app address both resolve to the official domain.
  async redirects() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "www.takween-design.com" }], destination: "https://takween-design.com/:path*", permanent: true },
      { source: "/:path*", has: [{ type: "host", value: "takween-design-topaz.vercel.app" }], destination: "https://takween-design.com/:path*", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
