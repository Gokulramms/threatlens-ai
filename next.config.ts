// next.config.ts

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable static export for server-side features
  output: undefined,

  // Webpack config to handle native modules
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Externalize native modules
      config.externals = [...(config.externals || [])];
    }
    return config;
  },

  // Security headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },

  // API timeout
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
