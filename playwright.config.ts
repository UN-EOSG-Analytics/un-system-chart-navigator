import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Reduced motion: layout changes apply at once (no view transitions), so
  // tests read the final layout; e2e/motion.spec.ts covers the animated path.
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // NOT `pnpm build` — that chains scripts/encrypt-site.js, which staticrypts
    // every HTML file in out/ (and hard-exits without STATICRYPT_PASSWORD).
    // `build:test` exists solely to produce a plain, servable out/.
    command: `pnpm run build:test && pnpm exec serve out -l tcp://127.0.0.1:${PORT}`,
    // The extended profile (config/site-variants.mjs), so the suite covers
    // every feature, the "With staff" view included
    env: { SITE_VARIANT: "extended" },
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
