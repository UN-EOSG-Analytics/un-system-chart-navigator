import { afterEach, describe, expect, it, vi } from "vitest";
import { PROFILES, resolveSiteVariant } from "../../config/site-variants.mjs";

describe("site profiles (config/site-variants.mjs)", () => {
  it("defaults to public; rejects an unknown value", () => {
    expect(resolveSiteVariant({})).toBe("public");
    expect(resolveSiteVariant({ SITE_VARIANT: "" })).toBe("public");
    expect(resolveSiteVariant({ SITE_VARIANT: "extended" })).toBe("extended");
    expect(() => resolveSiteVariant({ SITE_VARIANT: "placeholder" })).toThrow(
      /Invalid SITE_VARIANT/,
    );
  });

  it("only the extended profile has the view control and all links", () => {
    expect(PROFILES.public).toEqual({
      viewControl: false,
      allLinks: false,
      headquarters: false,
      governingBodies: false,
    });
    expect(PROFILES.extended).toEqual({
      viewControl: true,
      allLinks: true,
      headquarters: true,
      governingBodies: true,
    });
  });
});

describe("the public profile", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("has no view control; any ?show= loads All", async () => {
    vi.stubEnv("SITE_VARIANT", "public");
    vi.resetModules();
    const { FILTER_KEYS, readShow } = await import("@/lib/filters");
    const read = (q: string) => readShow(new URLSearchParams(q));
    expect(FILTER_KEYS).toEqual([]);
    for (const q of [
      "show=staff",
      "staff=1",
      "show=ceb",
      "ceb=1",
      "staff=1&ceb=1",
    ])
      expect(read(q)).toBe(null);
  });
});
