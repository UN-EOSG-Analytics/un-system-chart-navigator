import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    globals: false,
    include: ["tests/**/*.test.ts"],
    // The extended profile (config/site-variants.mjs), as in Playwright;
    // tests/unit/siteVariant.test.ts checks the public one
    env: { SITE_VARIANT: "extended" },
  },
});
