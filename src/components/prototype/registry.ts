/* Prototype versions of the chart home, chosen with `?view=<id>` (the
 * pattern of UN Results, Open UN and the Mandate Registry drafts). The
 * current chart stays reachable as "Current"; the default is the
 * recommended new version. The site is a static export, so pages read
 * `?view` in the browser. */

export type VersionOption = {
  id: string;
  label: string;
  /** One sentence on the idea; the tooltip of the switch. */
  description: string;
};

export type VersionSet = {
  options: readonly VersionOption[];
  defaultId: string;
};

export const homeVersions = {
  options: [
    {
      id: "current",
      label: "Current",
      description:
        "The chart as it is today: the principal organs with their organs, offices and organizations.",
    },
    {
      id: "types",
      label: "Types at a glance",
      description:
        "The same entities grouped by type, as in the A/80/318 annex: the counts first, then the cards.",
    },
    {
      id: "organizations",
      label: "Organizations only",
      description:
        "Only the funds and programmes, institutes, other entities, specialized agencies and related organizations, by type, with a CEB filter.",
    },
    {
      id: "organs",
      label: "Organs only",
      description:
        "The principal organs and their subsidiary bodies as a tree, without the organizations.",
    },
  ],
  defaultId: "types",
} as const satisfies VersionSet;

/** The version a `?view=` value selects; the default for unknown values. */
export function selectVersion(set: VersionSet, view: string | null) {
  return set.options.find((option) => option.id === view)?.id ?? set.defaultId;
}

/** Query keys that the prototype keeps across links and URL rewrites. */
export const PROTOTYPE_PARAMS = ["view", "sources"] as const;

/** `href` with the prototype params of the current URL added (browser only). */
export function keepPrototypeParams(href: string) {
  if (typeof window === "undefined") return href;
  const current = new URLSearchParams(window.location.search);
  const url = new URL(href, window.location.origin);
  for (const key of PROTOTYPE_PARAMS) {
    const value = current.get(key);
    if (value !== null && !url.searchParams.has(key))
      url.searchParams.set(key, value);
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

/** The URL of one version; `?view=` is dropped for the default version. */
export function versionHref(set: VersionSet, id: string, sources: boolean) {
  const params = new URLSearchParams();
  if (id !== set.defaultId) params.set("view", id);
  if (sources) params.set("sources", "1");
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
