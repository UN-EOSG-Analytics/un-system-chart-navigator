/**
 * Links from a chart entity to the same organization on the sister sites.
 * A link is shown only when the site publishes the code (snapshot in
 * src/data/sister-sites.json, made by scripts/prepare-sister-sites.mjs).
 * The chart code equals the CEB code, with one known alias (UN-Women).
 * Hosts are the draft hosts; change them here only.
 */
import snapshot from "@/data/sister-sites.json";

export const SISTER_HOSTS = {
  open: "https://open.un-two-zero.org",
  results: "https://results.un-two-zero.org",
  mandates: "https://mandates.un.org",
} as const;

/** Chart code → CEB code where the two differ. */
const CEB_ALIASES: Record<string, string> = {
  "UN-Women": "UN Women",
};

export const cebCode = (chartCode: string) =>
  CEB_ALIASES[chartCode] ?? chartCode;

const sets = {
  open: new Set(snapshot.open.codes),
  results: new Set(snapshot.results.codes),
  mandates: new Set(snapshot.mandates.codes),
};

export type SisterLink = {
  site: keyof typeof SISTER_HOSTS;
  siteName: string;
  label: string;
  href: string;
  /** For the Sources overlay. */
  from: string;
};

export function sisterLinks(chartCode: string): SisterLink[] {
  const code = cebCode(chartCode);
  const links: SisterLink[] = [];
  if (sets.open.has(code))
    links.push({
      site: "open",
      siteName: "Open UN",
      label: "Expenditure, revenue and staff",
      href: `${SISTER_HOSTS.open}/system/organizations/?year=2025#entity=${encodeURIComponent(code)}`,
      from: `Open UN ${snapshot.open.file} @ ${snapshot.open.commit}`,
    });
  if (sets.results.has(code))
    links.push({
      site: "results",
      siteName: "UN Results",
      label: "Results and contribution to the Goals",
      href: `${SISTER_HOSTS.results}/system/?org=${encodeURIComponent(code)}`,
      from: `UN Results ${snapshot.results.file} @ ${snapshot.results.commit}`,
    });
  if (sets.mandates.has(code))
    links.push({
      site: "mandates",
      siteName: "Mandate Registry",
      label: "UN System directory: governing bodies and contacts",
      href: `${SISTER_HOSTS.mandates}/system/contacts`,
      from: `Mandates ${snapshot.mandates.file} @ ${snapshot.mandates.commit}`,
    });
  return links;
}
