/* The site profiles of the System Chart Navigator, selected at build time
 * with SITE_VARIANT (as on results.un.org, config/site-variants.mjs there):
 *
 * - public: the site as published. No view control (all entries only);
 *   the sidebar links only the official website, the transparency portal
 *   and the sibling UN tools, and shows no social media.
 * - extended: everything, for development and review. Adds the view control
 *   (All · With staff · CEB members) and all sidebar links and social media.
 *
 * An unset SITE_VARIANT means public (owner, 15 Dec 2026): a build that
 * names no profile never shows more than the published site. Use
 * SITE_VARIANT=extended to work on the extra features.
 * No imports: next.config.ts, src/ and the unit tests load this file
 * directly. */

export const SITE_VARIANTS = /** @type {const} */ (["public", "extended"]);

/** @typedef {(typeof SITE_VARIANTS)[number]} SiteVariant */

/** The features of each profile. */
export const PROFILES = {
  public: {
    /** The view control (All · With staff · CEB members, ?show=). */
    viewControl: false,
    /** All of the sidebar's links and social media; else only the official
     * website, the transparency portal and the sibling UN tools. */
    allLinks: false,
    /** The sidebar's Headquarters field. */
    headquarters: false,
    /** The sidebar's Governing body section. */
    governingBodies: false,
  },
  extended: {
    viewControl: true,
    allLinks: true,
    headquarters: true,
    governingBodies: true,
  },
};

/**
 * The profile that `env` selects; public when SITE_VARIANT is unset.
 * Throws for an unknown value.
 * @param {Record<string, string | undefined>} env
 * @returns {SiteVariant}
 */
export function resolveSiteVariant(env) {
  const value = env.SITE_VARIANT;
  if (value === undefined || value === "") return "public";
  if (!SITE_VARIANTS.includes(/** @type {SiteVariant} */ (value)))
    throw new Error(
      `Invalid SITE_VARIANT: "${value}". Expected ${SITE_VARIANTS.join(", ")}.`,
    );
  return /** @type {SiteVariant} */ (value);
}
