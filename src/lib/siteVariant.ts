import {
  PROFILES,
  resolveSiteVariant,
  type SiteVariant,
} from "../../config/site-variants.mjs";

/**
 * The profile of this build (`SITE_VARIANT`, resolved once in
 * next.config.ts and passed on as NEXT_PUBLIC_SITE_VARIANT, so server and
 * browser agree). Outside Next (unit tests) SITE_VARIANT is read directly.
 */
export const siteVariant: SiteVariant = resolveSiteVariant({
  SITE_VARIANT:
    process.env.NEXT_PUBLIC_SITE_VARIANT ?? process.env.SITE_VARIANT,
});

/** The features of this build's profile. */
export const siteFeatures = PROFILES[siteVariant];
