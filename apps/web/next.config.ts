import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (see /Dockerfile).
  output: "standalone",
  // Trace files from the monorepo root so workspace packages are included.
  outputFileTracingRoot: path.join(__dirname, "../../"),
  // packages/ui ships TypeScript source; let Next compile it.
  transpilePackages: ["@zoolander/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
