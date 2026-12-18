import { Entity } from "@/types/entity";
import cebData from "../data/ceb-members.json";
import {
  affiliatedEntities,
  categoryFootnotes,
  categoryLinks,
  categoryOrderByPrincipalOrgan,
  categoryDisplayNames,
  entityFootnotes,
  principalOrganConfigs,
  unprintedCategoryHeadings,
  unprintedSubcategoryHeadings,
} from "@/lib/constants";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Creates a URL-safe slug from an entity name for use in routing and identification.
 * Normalizes special characters, spaces, and punctuation to create consistent slugs.
 *
 * @param entityName - The entity name to convert (e.g., "UN-Women", "UNICEF")
 * @returns A lowercase, hyphen-separated slug (e.g., "un-women", "unicef")
 *
 * @example
 * createEntitySlug("UN-Women") // Returns: "un-women"
 * createEntitySlug("UNHCR") // Returns: "unhcr"
 * createEntitySlug("World Bank Group") // Returns: "world-bank-group"
 */
export function createEntitySlug(entityName: string): string {
  return (
    entityName
      .toLowerCase()
      // Replace special characters and symbols (including underscores) with hyphens
      .replace(/[^a-z0-9\s-]/g, "-")
      // Replace multiple spaces or hyphens with single hyphen
      .replace(/[\s-]+/g, "-")
      // Remove leading/trailing hyphens
      .replace(/^-+|-+$/g, "")
  );
}

/**
 * Parses entity aliases from Airtable string format to an array.
 * Handles JSON-like string representations with single quotes.
 *
 * @param aliasString - String representation of aliases (e.g., "['RCS','UNDCO']")
 * @returns Array of alias strings, or empty array if parsing fails
 *
 * @example
 * parseEntityAliases("['RCS','UNDCO']") // Returns: ['RCS', 'UNDCO']
 * parseEntityAliases("RCS") // Returns: ['RCS']
 * parseEntityAliases("RCS, UNDCO") // Returns: ['RCS', 'UNDCO']
 * parseEntityAliases(null) // Returns: []
 */
export function parseEntityAliases(
  aliasString: string | null | undefined,
): string[] {
  if (!aliasString || typeof aliasString !== "string") return [];

  // Legacy Airtable list-literal form: "['RCS','UNDCO']"
  try {
    const parsed = JSON.parse(aliasString.replace(/'/g, '"'));
    if (Array.isArray(parsed)) {
      return parsed.filter((alias) => typeof alias === "string");
    }
    // Valid JSON but not a list (null, 123, true) — structured data, not aliases.
    // Without this, "null" would fall through and yield a bogus ["null"].
    return [];
  } catch {
    // Not JSON at all — fall through to the plain-text form below.
  }

  // Current form (cell_format="string" in python/api/airtable.py): "RCS" or "RCS, UNDCO"
  return aliasString
    .split(",")
    .map((alias) => alias.trim())
    .filter(Boolean);
}

/**
 * Converts a Tailwind CSS color class to a CSS custom property variable.
 * Used for accessing theme colors in inline styles and gradients.
 *
 * @param bgColorClass - Tailwind background color class (e.g., "bg-blue-500")
 * @returns CSS custom property string (e.g., "var(--color-blue-500)")
 *
 * @example
 * getCssColorVar("bg-blue-500") // Returns: "var(--color-blue-500)"
 * getCssColorVar("bg-gray-100") // Returns: "var(--color-gray-100)"
 */
export function getCssColorVar(bgColorClass: string): string {
  const colorName = bgColorClass.replace("bg-", "");
  return `var(--color-${colorName})`;
}

/**
 * Converts a Tailwind CSS color class to its dark mode CSS custom property.
 * Enables dark mode color theming in inline styles.
 *
 * @param bgColorClass - Tailwind background color class (e.g., "bg-blue-500")
 * @returns CSS custom property string for dark variant (e.g., "var(--color-blue-500-dark)")
 *
 * @example
 * getCssColorVarDark("bg-blue-500") // Returns: "var(--color-blue-500-dark)"
 */
export function getCssColorVarDark(bgColorClass: string): string {
  const colorName = bgColorClass.replace("bg-", "");
  return `var(--color-${colorName}-dark)`;
}

/**
 * Compares strings naturally by ignoring special characters for sorting.
 * Ensures logical alphabetical order for entity names with punctuation.
 *
 * @param a - First string to compare
 * @param b - Second string to compare
 * @returns Negative if a < b, positive if a > b, 0 if equal
 *
 * @example
 * naturalCompare("UN-Women", "UNWRA") // Treats as "UNWomen" vs "UNWRA"
 * ['UN-Women', 'UNWRA', 'UNICEF'].sort(naturalCompare)
 * // Returns: ['UNICEF', 'UNWRA', 'UN-Women']
 */
export function naturalCompare(a: string, b: string): number {
  // Remove special characters (hyphens, underscores, etc.) for comparison
  const cleanA = a.replace(/[-_\s]/g, "").toLowerCase();
  const cleanB = b.replace(/[-_\s]/g, "").toLowerCase();
  return cleanA.localeCompare(cleanB);
}

/**
 * Compares entity names using natural string comparison.
 * Semantic alias for naturalCompare to improve code readability.
 *
 * @param a - First entity name
 * @param b - Second entity name
 * @returns Negative if a < b, positive if a > b, 0 if equal
 *
 * @see naturalCompare
 */
export function naturalCompareEntities(a: string, b: string): number {
  return naturalCompare(a, b);
}

/**
 * Ordinal word to number mapping for sorting (First, Second, etc.)
 */
const ordinalOrder: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
};

/**
 * Extracts numeric order from ordinal text for sorting committees.
 * Used to sort "First Committee", "Second Committee", etc. numerically.
 *
 * @param str - String potentially containing an ordinal word
 * @returns Numeric position (1-10), or Infinity if no ordinal found
 *
 * @example
 * getOrdinalOrder("First Committee") // Returns: 1
 * getOrdinalOrder("Third Committee") // Returns: 3
 * getOrdinalOrder("Other Committees") // Returns: Infinity (sorts last)
 */
export function getOrdinalOrder(str: string): number {
  const firstWord = str.toLowerCase().split(/\s+/)[0];
  return ordinalOrder[firstWord] ?? Infinity;
}

/**
 * Sort key that writes a leading ordinal word as its number, so "First
 * Committee" … "Sixth Committee" sort as 1 … 6 (and, as digits, before
 * names that start with a letter).
 *
 * @example
 * ordinalSortKey("Second Committee") // Returns: "2 Committee"
 * ordinalSortKey("HLPF") // Returns: "HLPF"
 */
export function ordinalSortKey(str: string): string {
  const order = getOrdinalOrder(str);
  return order === Infinity ? str : str.replace(/^\S+/, String(order));
}

/**
 * Generates a URL for the contribution form with entity data prefilled.
 * Used to allow users to suggest updates to entity information.
 *
 * @param entity - Optional entity to prefill form with
 * @returns URL string with query parameters for prefilled form fields
 *
 * @example
 * generateContributeUrl() // Returns: "/contribute"
 * generateContributeUrl(unicefEntity) // Returns: "/contribute?prefill_entity=UNICEF&..."
 */
export function generateContributeUrl(entity?: Entity): string {
  const baseUrl = "/contribute";

  if (!entity) {
    return baseUrl;
  }

  const params = new URLSearchParams();

  // Helper function to add parameter if value is not null/empty
  const addParam = (
    key: string,
    value: string | number | boolean | string[] | null | undefined,
  ) => {
    if (
      value !== null &&
      value !== undefined &&
      value !== "" &&
      value !== "Not applicable" &&
      value !== "Not found" &&
      value !== "No link found"
    ) {
      // Handle arrays by joining them
      if (Array.isArray(value)) {
        params.set(`prefill_${key}`, value.join(", "));
      } else {
        params.set(`prefill_${key}`, String(value));
      }
    }
  };

  // Always set form contribution type
  params.set("prefill_form_contribution", "Edit existing Entity Data");

  // Add all entity fields
  addParam("edited_entity", entity.record_id);
  addParam("entity", entity.entity);
  addParam("entity_long", entity.entity_long);
  addParam("entity_combined", entity.entity_combined);
  addParam("entity_description", entity.entity_description);
  addParam("entity_link", entity.entity_link);
  addParam("category", entity.category);
  addParam("un_principal_organ", entity.un_principal_organ);
  addParam("is_ceb_member", entity.is_ceb_member);
  addParam("head_of_entity_level", entity.head_of_entity_level);
  addParam(
    "head_of_entity_title_specific",
    entity.head_of_entity_title_specific,
  );
  addParam("head_of_entity_title_general", entity.head_of_entity_title_general);
  addParam("head_of_entity_name", entity.head_of_entity_name);
  addParam("head_of_entity_bio_link", entity.head_of_entity_bio_link);
  addParam("head_of_entity_headshot_link", entity.head_of_entity_headshot_link);
  addParam("global_leadership_team_url", entity.global_leadership_team_url);
  addParam("foundational_mandate", entity.foundational_mandate);
  addParam("entity_logo_url", entity.entity_logo_url);
  addParam("entity_logo_available", entity.entity_logo_available);
  addParam("organizational_chart_link", entity.organizational_chart_link);
  addParam(
    "budget_financial_reporting_link",
    entity.budget_financial_reporting_link,
  );
  addParam("results_framework_link", entity.results_framework_link);
  addParam("strategic_plan_link", entity.strategic_plan_link);
  addParam("annual_reports_link", entity.annual_reports_link);
  addParam("transparency_portal_link", entity.transparency_portal_link);
  addParam("socials_linkedin", entity.socials_linkedin);
  addParam("socials_twitter", entity.socials_twitter);
  addParam("socials_instagram", entity.socials_instagram);
  addParam("entity_news_page", entity.entity_news_page);
  addParam("entity_branding_page", entity.entity_branding_page);
  addParam("entity_data_page", entity.entity_data_page);
  addParam("entity_logo_page", entity.entity_logo_page);
  addParam("entity_careers_page", entity.entity_careers_page);
  addParam("entity_wikipedia_page", entity.entity_wikipedia_page);
  addParam("entity_footnotes", entity.entity_footnotes);
  addParam("entity_aliases", entity.entity_aliases);
  addParam("entity_mandate_registry", entity.entity_mandate_registry);
  addParam(
    "entity_custom_mandate_registry",
    entity.entity_custom_mandate_registry,
  );
  addParam("review_needed", entity.review_needed);

  return `${baseUrl}?${params.toString()}`;
}

/**
 * Get label for a principal organ
 */
export function getPrincipalOrganLabel(organ: string | null): string {
  if (!organ) return "Other";
  return principalOrganConfigs[organ]?.label || organ;
}

/**
 * Normalize principal organ value (handle arrays and null)
 * Returns an array of principal organs, or null if none
 */
export function normalizePrincipalOrgan(
  organ: string[] | string | null,
): string[] | null {
  if (!organ) return null;
  if (Array.isArray(organ)) {
    return organ.length > 0 ? organ : null;
  }
  return [organ];
}

/**
 * Get footnote numbers for a category within a principal organ context
 * @param principalOrgan - The principal organ context
 * @param category - The category name (optional - if omitted, returns organ-level footnotes)
 * @returns Array of footnote numbers or null if no footnotes exist
 */
export function getCategoryFootnote(
  principalOrgan: string | null,
  category?: string,
): number[] | null {
  if (!principalOrgan) return null;

  // If no category provided, look for organ-level footnotes
  if (!category) {
    return categoryFootnotes[principalOrgan] || null;
  }

  // Look for category-level footnotes
  const key = `${principalOrgan}|${category}`;
  return categoryFootnotes[key] || null;
}

/**
 * Footnote marks on an organ's box label ("DEPARTMENTS AND OFFICES⁷"): the
 * marks of the category the label names (case ignored), as the PDF prints
 * them on that label.
 */
export function getSectionHeadingFootnote(
  principalOrgan: string,
  sectionHeading: string,
): number[] | null {
  const key = `${principalOrgan}|${sectionHeading}`.toLowerCase();
  const match = Object.keys(categoryFootnotes).find(
    (candidate) => candidate.toLowerCase() === key,
  );
  return match ? categoryFootnotes[match] : null;
}

/**
 * Get external link URL for a category heading within a principal organ context
 * @param principalOrgan - The principal organ context
 * @param category - The category name
 * @returns URL string or null if no link is configured
 */
export function getCategoryLink(
  principalOrgan: string | null,
  category: string,
): string | null {
  if (!principalOrgan) return null;
  const key = `${principalOrgan}|${category}`;
  return categoryLinks[key] || null;
}

/**
 * Heading text of a category within a principal organ section: the
 * `categoryDisplayNames` override, else the category itself.
 */
export function getCategoryDisplayName(
  principalOrgan: string | null,
  category: string,
): string {
  if (!principalOrgan) return category;
  return categoryDisplayNames[`${principalOrgan}|${category}`] ?? category;
}

/**
 * Get footnote numbers for a specific entity
 * @param entityShortName - The entity's short name (e.g., "HLPF")
 * @returns Array of footnote numbers or null if no footnotes exist
 */
export function getEntityFootnote(entityShortName: string): number[] | null {
  return entityFootnotes[entityShortName] || null;
}

/**
 * Marks a chip carries for its category heading while that heading is not on
 * screen (an organ's collapsed preview, or an organ without category
 * headings): "Funds and Programmes¹" puts 1 on UNDP. Marks the organ's box
 * label already shows are left out.
 */
/**
 * The Chart's note 1 ("Member of the … CEB") printed on a heading reaches
 * only the entries under it that are CEB members (`ceb-members.json`): not
 * UNCDF and UNV under "Funds and Programmes¹", nor IBRD, IDA and IFC under
 * "SPECIALIZED AGENCIES¹".
 */
const CEB_NOTE = 1;
const isCebMember = (id: string) => id in cebData.members;
const inheritedNotes = (id: string, notes: number[]) =>
  notes.filter((n) => n !== CEB_NOTE || isCebMember(id));

export function getHiddenHeadingFootnotes(
  id: string,
  principalOrgan: string,
  category: string | null,
  sectionHeading: string | null,
): number[] {
  if (!category?.trim()) return [];
  const shown = new Set(
    sectionHeading
      ? (getSectionHeadingFootnote(principalOrgan, sectionHeading) ?? [])
      : [],
  );
  return inheritedNotes(
    id,
    (getCategoryFootnote(principalOrgan, category) ?? []).filter(
      (n) => !shown.has(n),
    ),
  );
}

/**
 * The Chart's numbered notes that bear on an entity or heading page, as its
 * sidebar lists them: its own marks, and the marks on the organ section and
 * the category heading it stands under (for a box heading page, the marks
 * on that box's category).
 */
export function getChartFootnotes(entity: {
  entity: string;
  entity_long?: string | null;
  un_principal_organ: string[] | string | null;
  category: string | null;
  heading?: string;
}): number[] {
  const numbers = new Set<number>(entityFootnotes[entity.entity] ?? []);
  const add = (key: string) =>
    categoryFootnotes[key]?.forEach((n) => numbers.add(n));
  for (const organ of normalizePrincipalOrgan(entity.un_principal_organ) ??
    []) {
    if (entity.heading === "section" || entity.heading === "category") {
      const name = entity.category?.trim() || entity.entity_long || "";
      const key = Object.keys(categoryFootnotes).find(
        (k) => k.toLowerCase() === `${organ}|${name}`.toLowerCase(),
      );
      if (key) add(key);
      continue;
    }
    const inherit = (key: string) =>
      // a heading's own page keeps all its marks
      (entity.heading
        ? (categoryFootnotes[key] ?? [])
        : inheritedNotes(entity.entity, categoryFootnotes[key] ?? [])
      ).forEach((n) => numbers.add(n));
    inherit(organ);
    if (entity.category?.trim()) inherit(`${organ}|${entity.category}`);
  }
  return [...numbers].sort((a, b) => a - b);
}

/**
 * Lines of the entry data's own notes (`entity_footnotes`) that restate one
 * of the Chart's numbered notes, in the singular ("This organization is…"),
 * by note number. Such a line is shown as that Chart note, not twice.
 */
const DATA_NOTE_RESTATES: [RegExp, number][] = [
  [
    /^Member of the United Nations System Chief Executives Board for Coordination \(CEB\)\.?$/,
    1,
  ],
  [/focal point vis-[àa]-vis the United Nations Foundation/, 2],
  [/separate and independent from the United Nations/, 3],
  [/^International Centre for Settlement of Investment Disputes \(ICSID\)/, 5],
  [/secretariat of this entity is part of the United Nations Secretariat/, 6],
  [/^HLPF was established by the General Assembly/, 9],
];

/**
 * The notes a sidebar lists: the Chart's numbered notes that bear on the
 * entry (`getChartFootnotes`, plus any its data notes restate), and the data
 * notes that restate none of them, as written.
 */
export function getSidebarNotes(entity: {
  entity: string;
  entity_long?: string | null;
  un_principal_organ: string[] | string | null;
  category: string | null;
  heading?: string;
  entity_footnotes?: string | null;
}): { chart: number[]; own: string[] } {
  const chart = new Set(getChartFootnotes(entity));
  const own: string[] = [];
  for (const raw of (entity.entity_footnotes ?? "").split("\n")) {
    const line = raw.replace(/^-\s*/, "").trim();
    if (!line) continue;
    const restated = DATA_NOTE_RESTATES.find(([re]) => re.test(line));
    if (restated) chart.add(restated[1]);
    else own.push(line);
  }
  return { chart: [...chart].sort((a, b) => a - b), own };
}

/**
 * Get all categories sorted by their order within a principal organ context
 * @param categories - Array of category names to sort
 * @param principalOrgan - The principal organ context for hierarchical sorting
 * @returns Sorted array of category names
 */
export function getSortedCategories(
  categories: string[],
  principalOrgan: string | null,
): string[] {
  return categories.sort((a, b) => {
    let orderA = 999;
    let orderB = 999;

    if (principalOrgan && categoryOrderByPrincipalOrgan[principalOrgan]) {
      orderA = categoryOrderByPrincipalOrgan[principalOrgan][a] ?? 999;
      orderB = categoryOrderByPrincipalOrgan[principalOrgan][b] ?? 999;
    }

    if (orderA !== orderB) {
      return orderA - orderB;
    }
    // Fallback to alphabetical if same order or not configured
    return a.localeCompare(b);
  });
}

/**
 * The first of an entity's principal organs in the chart's order: the organ
 * whose section shows it (`EntityGrid`), except for a body joined to two
 * organs (`getJointBodyOrgans`), which has a box of its own.
 */
export function getShownOrgan(entity: {
  un_principal_organ: string[] | string | null;
}): string | null {
  return getOrgansInChartOrder(entity)?.[0] ?? null;
}

function getOrgansInChartOrder(entity: {
  un_principal_organ: string[] | string | null;
}): string[] | null {
  const organs = normalizePrincipalOrgan(entity.un_principal_organ);
  if (!organs || organs.length === 0) return null;
  return [...organs].sort(
    (a, b) =>
      (principalOrganConfigs[a]?.order ?? 999) -
      (principalOrganConfigs[b]?.order ?? 999),
  );
}

/**
 * The organs of a body the chart joins to two principal organs (PBC: the
 * General Assembly and the Security Council; HLPF: the General Assembly and
 * the Economic and Social Council), in the chart's order; null for every
 * other entry. As on the published Chart, such a body is shown once, in a
 * box of its own (`JointBodyBox`, after the General Assembly), not in an
 * organ's box.
 */
export function getJointBodyOrgans(entity: {
  un_principal_organ: string[] | string | null;
}): string[] | null {
  const organs = getOrgansInChartOrder(entity);
  return organs && organs.length >= 2 ? organs : null;
}

/**
 * Where an entity stands on the chart, as the chart's own headings: one path
 * per principal organ it is shown under, e.g. ["General Assembly",
 * "Subsidiary organs", "Intergovernmental and Expert Bodies", …]. Blank
 * categories and suppressed subcategories are left out.
 */
export function getChartPlacement(entity: {
  entity?: string;
  un_principal_organ: string[] | string | null;
  category: string | null;
  subcategory: string | null;
}): string[][] {
  const organs = normalizePrincipalOrgan(entity.un_principal_organ) ?? [];
  return organs.map((organ) => {
    const config = principalOrganConfigs[organ];
    const path = [config?.label ?? organ];
    if (config?.sectionHeading) {
      const heading = config.sectionHeading.toLowerCase();
      path.push(heading.charAt(0).toUpperCase() + heading.slice(1));
    }
    // Only the headings the page shows (unprinted ones are left out)
    if (
      !config?.skipCategoryLayer &&
      entity.category?.trim() &&
      !unprintedCategoryHeadings.has(`${organ}|${entity.category}`)
    ) {
      path.push(getCategoryDisplayName(organ, entity.category).trim());
      const sub = entity.subcategory?.trim();
      if (sub && !unprintedSubcategoryHeadings.has(sub)) path.push(sub);
    }
    const parent = entity.entity && affiliatedEntities[entity.entity]?.parent;
    if (parent) path.push(parent);
    return path;
  });
}

/** Host name of a URL for display beside an outbound link, without a
 *  leading "www." ("un.org"). */
export function getLinkHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\d*\./, "");
  } catch {
    return url;
  }
}
