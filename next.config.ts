import type { NextConfig } from "next";
import { resolveSiteVariant } from "./config/site-variants.mjs";

// "Get data" downloads of the PDF-entities version (public/pdf-entities/,
// gitignored): regenerated from the raw data files on every dev/build start.
// eslint-disable-next-line @typescript-eslint/no-require-imports
require("./scripts/generate-pdf-data.js");

// The site profile (config/site-variants.mjs): public unless SITE_VARIANT
// says extended. Resolved once at build time, so server and browser use the
// same profile. Throws for an unknown value.
const siteVariant = resolveSiteVariant(process.env);

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_SITE_VARIANT: siteVariant,
  },
  output: "export",
  // @un-eosg/ui ships TypeScript sources (header, footer, detail panel)
  transpilePackages: ["@un-eosg/ui"],
  trailingSlash: true,
  reactStrictMode: true,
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
