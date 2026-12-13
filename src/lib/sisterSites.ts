/**
 * Links from a chart entity to the same organization on the sister sites.
 * A link is shown only when the site publishes the code (snapshot in
 * src/data/sister-sites.json, made by scripts/prepare-sister-sites.mjs).
 *
 * The chart code is the site code, except for the aliases below. Where a
 * site has no page for the entity itself but publishes a total that
 * contains it (Open UN: "UN Secretariat", "Peacekeeping Operations"), the
 * panel shows a rollup link with a label that says so.
 * Hosts are the draft hosts; change them here only.
 */
import snapshot from "@/data/sister-sites.json";
import {
  classify,
  type MiniMapEntityInput,
  type SystemTypeId,
} from "@/components/minimap/data";

export const SISTER_HOSTS = {
  open: "https://open.un-two-zero.org",
  results: "https://results.un-two-zero.org",
  mandates: "https://mandates.un.org",
} as const;

type Site = keyof typeof SISTER_HOSTS;

/** Chart code → site code where the two differ (per site). */
const SITE_ALIASES: Record<string, Partial<Record<Site, string>>> = {
  "UN-Women": { open: "UN Women", results: "UN Women", mandates: "UN Women" },
  "WORLD BANK GROUP": { mandates: "World Bank" },
  // The chart has the Programme Coordinating Board, not the programme.
  "UNAIDS PCB": { open: "UNAIDS", results: "UNAIDS", mandates: "UNAIDS" },
};

/** Why an alias links to another code (shown under the link). */
const ALIAS_NOTES: Record<string, string> = {
  "UNAIDS PCB": "UNAIDS, the programme that this board governs",
};

/** The code of a chart entity on one sister site. */
export const siteCode = (chartCode: string, site: Site) =>
  SITE_ALIASES[chartCode]?.[site] ?? chartCode;

const sets: Record<Site, Set<string>> = {
  open: new Set(snapshot.open.codes),
  results: new Set(snapshot.results.codes),
  mandates: new Set(snapshot.mandates.codes),
};

/** Open UN totals that contain the rows of a chart type. */
const OPEN_ROLLUPS: Partial<
  Record<
    SystemTypeId,
    { code: string; label: string; when: (e: SisterInput) => boolean }
  >
> = {
  secretariat: {
    code: "UN Secretariat",
    label: "Part of the UN Secretariat total on Open UN",
    when: () => true,
  },
  "peace-operations": {
    code: "Peacekeeping Operations",
    label: "Part of Peacekeeping Operations on Open UN",
    when: (e) => e.category === "Peacekeeping Operations",
  },
};

export type SisterInput = MiniMapEntityInput;

export type SisterLink = {
  site: Site;
  siteName: string;
  label: string;
  href: string;
  /** True when the link goes to a total that contains the entity. */
  rollup: boolean;
  /** For the Sources overlay. */
  from: string;
};

const openHref = (code: string) =>
  `${SISTER_HOSTS.open}/system/organizations/?year=2025#entity=${encodeURIComponent(code)}`;

export function sisterLinks(entity: SisterInput): SisterLink[] {
  const chartCode = entity.entity;
  const has = (site: Site) => sets[site].has(siteCode(chartCode, site));
  const note = ALIAS_NOTES[chartCode];
  const links: SisterLink[] = [];

  const openFrom = `Open UN ${snapshot.open.file} @ ${snapshot.open.commit}`;
  if (has("open")) {
    links.push({
      site: "open",
      siteName: "Open UN",
      label: note
        ? `Expenditure, revenue and staff of ${note}`
        : "Expenditure, revenue and staff",
      href: openHref(siteCode(chartCode, "open")),
      rollup: false,
      from: openFrom,
    });
  } else {
    const rollup = OPEN_ROLLUPS[classify(entity)];
    if (rollup && rollup.when(entity) && sets.open.has(rollup.code))
      links.push({
        site: "open",
        siteName: "Open UN",
        label: rollup.label,
        href: openHref(rollup.code),
        rollup: true,
        from: `${openFrom} (rollup code "${rollup.code}")`,
      });
  }

  if (has("results"))
    links.push({
      site: "results",
      siteName: "UN Results",
      label: note
        ? `Results of ${note}`
        : "Results and contribution to the Goals",
      href: `${SISTER_HOSTS.results}/system/?org=${encodeURIComponent(siteCode(chartCode, "results"))}`,
      rollup: false,
      from: `UN Results ${snapshot.results.file} @ ${snapshot.results.commit}`,
    });

  // The Mandate Registry has a directory of the UN System, not a page per
  // entity: the link goes to the directory and says so.
  if (has("mandates"))
    links.push({
      site: "mandates",
      siteName: "Mandate Registry: UN System directory",
      label: `Directory of all UN System organizations (governing bodies and contacts); lists ${siteCode(chartCode, "mandates")}`,
      href: `${SISTER_HOSTS.mandates}/system/contacts`,
      rollup: false,
      from: `Mandates ${snapshot.mandates.file} @ ${snapshot.mandates.commit}`,
    });
  return links;
}

/** The sentence when no sister site has a link, by type. */
export function noLinkSentence(entity: SisterInput) {
  const type = classify(entity);
  if (type === "organ-bodies")
    return "Open UN, UN Results and the Mandate Registry list organizations, not intergovernmental bodies. None of them has a page for this body.";
  if (type === "peace-operations")
    return "Open UN, UN Results and the Mandate Registry have no separate page for this mission.";
  if (type === "secretariat")
    return "Open UN, UN Results and the Mandate Registry have no separate page for this office.";
  return "Open UN, UN Results and the Mandate Registry do not list this organization.";
}
