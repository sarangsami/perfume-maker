import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  rewrites() {
    return {
      beforeFiles: [{
        source: "/",
        has: [{ type: "header", key: "user-agent", value: ".*iPad.*CPU OS 10_.*" }],
        destination: "/ipad",
      }],
    };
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
