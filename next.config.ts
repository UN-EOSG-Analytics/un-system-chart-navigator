import type { NextConfig } from "next";

// "Get data" downloads of the PDF-entities version (public/pdf-entities/,
// gitignored): regenerated from the raw data files on every dev/build start.
// eslint-disable-next-line @typescript-eslint/no-require-imports
require("./scripts/generate-pdf-data.js");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  // @un-eosg/ui ships TypeScript source (BinaryToggle for the staff toggle)
  transpilePackages: ["@un-eosg/ui"],
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ["127.0.0.1"],
  logging: {
    browserToTerminal: true,
  },
};

export default nextConfig;
