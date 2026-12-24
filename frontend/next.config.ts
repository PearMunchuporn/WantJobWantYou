import type { NextConfig } from "next";

const AUTH_URL = process.env.AUTH_URL ?? "http://127.0.0.1:8012";
const PROFILE_URL = process.env.PROFILE_URL ?? "http://127.0.0.1:8013";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      { source: "/api/auth/:path*", destination: `${AUTH_URL}/auth/:path*` },
      { source: "/api/profile/:path*", destination: `${PROFILE_URL}/profile/:path*` },
    ];
  },
};

export default nextConfig;