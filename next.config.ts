import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produce a self-contained server in .next/standalone — smaller Docker images
  output: "standalone",

  // Keep Prisma out of the webpack bundle so its native query-engine binary
  // is preserved and copied into the standalone output correctly
  serverExternalPackages: ["@prisma/client", "prisma"],
};

export default nextConfig;
