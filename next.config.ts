import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // This app lives inside a parent repo that has its own lockfile; without pinning
  // the root, Next infers the parent as the workspace root and traces the wrong tree.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
