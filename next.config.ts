import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "**",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  /* We can add other options if needed, like server external packages for sharp */
  serverExternalPackages: ["sharp"],
};

export default nextConfig;
