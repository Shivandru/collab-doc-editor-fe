import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const backend = process.env.BACKEND_URL || "http://localhost:4000";
    return {
      afterFiles: [
        { source: "/api/auth/google", destination: `${backend}/api/auth/google` },
        { source: "/api/auth/me", destination: `${backend}/api/auth/me` },
      ],
      fallback: [{ source: "/api/:path*", destination: `${backend}/api/:path*` }],
    };
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
