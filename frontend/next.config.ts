import type { NextConfig } from "next";

const AUTH_URL = process.env.AUTH_URL ?? "http://127.0.0.1:8012";
const PROFILE_URL = process.env.PROFILE_URL ?? "http://127.0.0.1:8013";
const JOB_URL = process.env.JOB_URL ?? "http://127.0.0.1:8014";
const ATS_URL = process.env.ATS_URL ?? "http://127.0.0.1:8011";
const APPLICATION_URL = process.env.APPLICATION_URL ?? "http://127.0.0.1:8015";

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
      { source: "/api/jobs", destination: `${JOB_URL}/jobs` },
      { source: "/api/jobs/:path*", destination: `${JOB_URL}/jobs/:path*` },
      { source: "/api/ats/:path*", destination: `${ATS_URL}/ats/:path*` },
      { source: "/api/applications", destination: `${APPLICATION_URL}/applications` },
      { source: "/api/applications/:path*", destination: `${APPLICATION_URL}/applications/:path*` },
    ];
  },
};

export default nextConfig;