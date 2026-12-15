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

  it("only the extended profile has the staff view", () => {
    expect(PROFILES.public.staffView).toBe(false);
    expect(PROFILES.extended.staffView).toBe(true);
  });
});

describe("the public profile", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("offers All and CEB members only; ?show=staff loads All", async () => {
    vi.stubEnv("SITE_VARIANT", "public");
    vi.resetModules();
    const { FILTER_KEYS, readShow } = await import("@/lib/filters");
    const read = (q: string) => readShow(new URLSearchParams(q));
    expect(FILTER_KEYS).toEqual(["ceb"]);
    expect(read("show=staff")).toBe(null);
    expect(read("staff=1")).toBe(null);
    expect(read("show=ceb")).toBe("ceb");
    expect(read("staff=1&ceb=1")).toBe("ceb");
  });
});
