/**
 * Centralized configuration for the UN System Chart Navigator.
 *
 * This file serves as the single source of truth for all application settings,
 * including:
 * - Entity display behavior (long names, external links, tooltips)
 * - Entity relationships (affiliated entities, dual-organ handling)
 * - Sorting and ordering rules
 * - Principal organ configurations (colors, labels, links)
 * - Category and subcategory settings
 * - Footnotes and special notations
 *
 * When adding new configuration:
 * 1. Add to the appropriate section with clear JSDoc documentation
 * 2. Use TypeScript types for type safety
 * 3. Include examples in comments
 * 4. Keep related settings grouped together
 *
 * @module constants
 */

// Centralized constants for UN System Chart Navigator ------------------------------
// This file contains all configuration for principal organs and categories

/**
 * Minimal shape for display-only placeholder entities.
 * Only the fields needed for card rendering and placement are required.
 * Cast to `Entity` when merging into the entity list (see `entities.ts`).
 */
export interface PlaceholderEntity {
  entity: string;
  /** Name shown as the sidebar title (as printed on the PDF chart) */
  entity_long: string;
  /** First outbound link (kept for code that reads `entity_link`) */
  entity_link: string;
  un_principal_organ: string[];
  category: string;
  subcategory: string | null;
  /**
   * "list" — stands for a group of bodies listed on an external index page;
   * its sidebar shows the link(s) and `externalListDisclaimer`.
   * "body" — a single body with no data record (e.g. IRMCT).
   */
  kind: "list" | "body";
  /** Outbound links shown in the sidebar, in order */
  links: { label: string; url: string }[];
  /** The item of the PDF chart this card stands for */
  pdfItem: string;
}

/**
 * Application feature flags.
 *
 * Keep staged or optional UI behind explicit flags here so components can
 * consistently reference a single source of truth.
 *
 * - `pdfEntitiesOnly` — show only the data entities listed in
 *   `src/data/pdf-entities.json` (the items of the published PDF chart, plus
 *   the Main Committees and peacekeeping operations kept as entries).
 */
export const featureFlags = {
  contribute: false,
  pdfEntitiesOnly: true,
  /** Governing bodies in the governed entity's sidebar and in search
   *  (`governingBodies`). Off for now: the mappings are incomplete (no
   *  UN-Women, UNHCR, UNODC, UNCDF/UNV, UNIDIR) and unsourced. While off,
   *  the bodies stay off the chart and their old slugs still resolve. */
  governingBodies: false,
} as const;

/**
 * Copy for the shared site header and footer (`@un-eosg/ui` SiteHeader and
 * SiteFooter; the package takes all copy as props).
 */
export const siteChrome = {
  brand: "United Nations",
  descriptor: "System Chart Navigator",
  badge: "Preview",
  homeLabel: "UN System Chart Navigator, home",
  menuLabel: "Open navigation menu",
  nav: [{ href: "/about/", label: "About" }],
  contribute: { href: "/contribute/", label: "Contribute" },
} as const;

/**
 * Title and intro at the top of the home page (as the other EOSG sites: a
 * short headline, then one paragraph of at most two lines on a desktop).
 */
export const homeHeading = {
  title: "Find your way around the UN system.",
  intro:
    "The UN System Chart, made searchable: find any entity, see where it sits, and follow its links.",
} as const;

/**
 * The two groups of sections on the home page, as the published Chart sets
 * them apart: the six principal organs, then the organizations outside them
 * (the Chart's note 3).
 */
export const organGroups = {
  organs: {
    heading: "Principal organs",
  },
  other: {
    heading: "Specialized agencies and related organizations",
  },
  /** "On the chart" in a principal organ's own sidebar */
  organFact: "One of the six principal organs of the United Nations",
} as const;

/**
 * Display-only placeholder entities that are NOT real UN entities and should
 * never appear in the dataset (Airtable, PostgreSQL, CSV exports).
 *
 * Each stands for an item of the PDF chart that the dataset has no record
 * for: a class of bodies listed on an external index page ("list"), or a
 * single body (IRMCT; IBRD, IDA, IFC — "body"). Cards open the sidebar (own `?entity=` slug);
 * they never navigate to the external page directly.
 *
 * Merged into the full entity list at runtime in `entities.ts`.
 */
export const placeholderEntities: PlaceholderEntity[] = [
  // General Assembly — Intergovernmental and Expert Bodies
  {
    entity: "GA standing committees and ad hoc bodies",
    entity_long: "Standing committees and ad hoc bodies",
    entity_link: "https://www.un.org/en/ga/about/subsidiary/index.shtml",
    un_principal_organ: ["General Assembly"],
    category: "Intergovernmental and Expert Bodies",
    subcategory: "Standing Committees and other bodies",
    kind: "list",
    // only EN available
    links: [
      {
        label: "Subsidiary organs of the General Assembly",
        url: "https://www.un.org/en/ga/about/subsidiary/index.shtml",
      },
    ],
    pdfItem: "Standing committees and ad hoc bodies",
  },
  // Security Council
  {
    entity: "SC standing committees and ad hoc bodies",
    entity_long: "Standing committees and ad hoc bodies",
    entity_link:
      "https://main.un.org/securitycouncil/en/content/repertoire/standing-and-ad-hoc-committees",
    un_principal_organ: ["Security Council"],
    category: "Committees",
    subcategory: null,
    kind: "list",
    links: [
      {
        label: "Standing and ad hoc committees",
        url: "https://main.un.org/securitycouncil/en/content/repertoire/standing-and-ad-hoc-committees",
      },
    ],
    pdfItem: "Standing committees and ad hoc bodies",
  },
  {
    entity: "Sanctions Committees",
    entity_long: "Sanctions Committees",
    entity_link: "https://main.un.org/securitycouncil/en/sanctions/information",
    un_principal_organ: ["Security Council"],
    category: "Committees",
    subcategory: null,
    kind: "list",
    links: [
      {
        label: "Sanctions",
        url: "https://main.un.org/securitycouncil/en/sanctions/information",
      },
    ],
    pdfItem: "Sanctions Committees",
  },
  {
    entity: "IRMCT",
    entity_long: "International Residual Mechanism for Criminal Tribunals",
    entity_link: "https://www.irmct.org/",
    un_principal_organ: ["Security Council"],
    category: "International Tribunals",
    subcategory: null,
    kind: "body",
    links: [{ label: "Official website", url: "https://www.irmct.org/" }],
    pdfItem: "International Residual Mechanism for Criminal Tribunals",
  },
  {
    entity: "Special political missions",
    entity_long: "Special political missions",
    entity_link: "https://www.unmissions.org/",
    un_principal_organ: ["Security Council"],
    category: "Peacekeeping Operations",
    subcategory: null,
    kind: "list",
    links: [
      { label: "United Nations missions", url: "https://www.unmissions.org/" },
    ],
    pdfItem: "Peacekeeping operations and special political missions",
  },
  // Specialized Agencies — the institutions the PDF prints as bulleted
  // sub-items of WORLD BANK GROUP (shown after it via `affiliatedEntities`).
  // Websites as linked from the World Bank Group's own sites.
  {
    entity: "IBRD",
    entity_long: "International Bank for Reconstruction and Development",
    entity_link: "https://www.worldbank.org/en/who-we-are/ibrd",
    un_principal_organ: ["Specialized Agencies"],
    category: "",
    subcategory: null,
    kind: "body",
    links: [
      {
        label: "Official website",
        url: "https://www.worldbank.org/en/who-we-are/ibrd",
      },
    ],
    pdfItem: "IBRD International Bank for Reconstruction and Development",
  },
  {
    entity: "IDA",
    entity_long: "International Development Association",
    entity_link: "https://ida.worldbank.org/",
    un_principal_organ: ["Specialized Agencies"],
    category: "",
    subcategory: null,
    kind: "body",
    links: [{ label: "Official website", url: "https://ida.worldbank.org/" }],
    pdfItem: "IDA International Development Association",
  },
  {
    entity: "IFC",
    entity_long: "International Finance Corporation",
    entity_link: "https://www.ifc.org/",
    un_principal_organ: ["Specialized Agencies"],
    category: "",
    subcategory: null,
    kind: "body",
    links: [{ label: "Official website", url: "https://www.ifc.org/" }],
    pdfItem: "IFC International Finance Corporation",
  },
];

/**
 * Disclaimer shown in the sidebar of every "list" placeholder, beneath its
 * outbound link(s). Wording follows the disclaimer of the DGC's UN System
 * Chart, as proposed in review feedback (Dec 2026), with the name of the organ whose list
 * it is; a list outside the principal organs names the United Nations system.
 */
export const externalListDisclaimer = (organ: string | null) =>
  `The link leads to a separate United Nations webpage which is intended to provide information on the functional organization of ${
    organ && principalOrganConfigs[organ]?.principalOrgan
      ? `the ${organ}`
      : "the United Nations system"
  } and is for information purposes only. The relevant rules of the Organization should be consulted in order to establish the legal status, functions and reporting lines of each entity shown on the relevant United Nations webpage. The information on the relevant United Nations webpage may not be complete or up to date.`;

/**
 * The view control in the controls row: one segmented control (a radio
 * group) choosing all entries or one view. Hovering or focusing a segment
 * that is not selected dims the entries it would remove; selecting it removes
 * them. The per-entry data is generated (`src/data/staff-states.json`,
 * `src/data/ceb-members.json`). Under "CEB members" the sidebar shows the
 * membership line under `heading`; "With staff" adds nothing to the sidebar.
 */
export const showControl = {
  /** Accessible name of the group */
  label: "Show",
  all: "All",
} as const;

export const filterConfigs = {
  staff: {
    /** The segment's label (and accessible name) */
    label: "With staff",
    /** The precise basis, the segment's accessible description */
    description:
      "Entries for which UN system documents report staff or expenses.",
  },
  ceb: {
    label: "CEB members",
    description:
      "Members of the UN System Chief Executives Board for Coordination, as listed on its website; each entry\u2019s panel gives the source.",
    /** Heading of the membership line in the sidebar */
    heading: "CEB membership",
  },
} as const;

/** Status line under the controls row while a view is selected. */
export const filterStatus = (
  key: "staff" | "ceb",
  shown: number,
  total: number,
) =>
  key === "staff"
    ? `Showing ${shown} of ${total} entries for which UN system documents report staff or expenses.`
    : `Showing ${shown} of ${total} entries. Each entry\u2019s panel gives the source.`;

/** A plain note under the status line, per view. */
export const filterNotes: Partial<Record<"staff" | "ceb", string>> = {
  ceb: "The United Nations is a member through its Secretariat, as a whole; the Secretariat's departments and offices are not listed separately.",
};

/**
 * Under CEB members, the Secretariat's sidebar line after the membership
 * line: why the United Nations' seat is the Secretariat's (the CEB's code
 * lists, generate-ceb-members.js).
 */
export const cebSecretariatLine =
  "The CEB lists the member as “United Nations”; in the CEB's data standards, that is the United Nations Secretariat, whose head, the Secretary-General, chairs the Board.";

const listWords = (items: string[]) =>
  items.length <= 1
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/**
 * Sidebar line of a group chip shown under "CEB members" only because of its
 * joined chips. It says why the chip is shown and makes no claim about the
 * group itself.
 */
export const shownThroughCebLine = (parts: string[]) =>
  `Shown because ${listWords(parts)} ${parts.length > 1 ? "are members" : "is a member"}.`;

/**
 * Methodological note, a paragraph of its own after the Chart's disclaimer in
 * the footer (wording from review feedback, Dec 2026). "UN System Chart" is
 * the link, to the Chart's page on un.org (the URL is not shown).
 */
export const methodologyNote = {
  before: "This webpage is based on the ",
  linkText: "UN System Chart",
  href: "https://www.un.org/delegate/page/un-system-chart",
  after:
    " published by the Department of Global Communications and may be updated from time to time.",
} as const;

/** Link after the methodological note, to the methodology on the About page */
export const methodologyLink = {
  label: "Methodology",
  href: "/about/#methodology",
};

/**
 * "Further resources" cards at the foot of the home page, below the notes:
 * the sibling UN tools the sidebar links into (as the cards at the foot of
 * OpenUN and UN Results; descriptions as UN Results words them). OpenUN and
 * UN Results point at their preview deployments until those go live.
 */
export const furtherResources = {
  heading: "Further resources",
  items: [
    {
      title: "UN Mandate Registry",
      description:
        "Explore UN mandates and their links to programmes and results.",
      href: "https://mandates.un.org/",
    },
    {
      title: "Open UN",
      description:
        "Financial data on the UN Secretariat and the wider UN system.",
      href: "https://open.un.org/",
    },
    {
      title: "UN Results",
      description:
        "What the UN Secretariat sets out to achieve, and what it delivers.",
      href: "https://results.un.org/",
    },
  ],
} as const;

/**
 * Headings that open the sidebar (own `?entity=` slug) instead of linking
 * out. No heading leaves the site.
 *
 * `kind: "list"` — the heading's link goes to a page listing bodies: the
 * sidebar has the layout of a "list" card (the heading's name, where it
 * stands on the chart, the outbound link with its host, and
 * `externalListDisclaimer`).
 * `kind: "body"` with `heading: "organ"` — a principal organ's own tile: the
 * sidebar says it is a principal organ and links to the organ's website.
 * (The ICJ has a data entry; its tile opens that: `detailsEntity`.)
 *
 * `heading`: "organ" — the organ title; "section" — the box heading under it
 * (`sectionHeading`, e.g. "SUBSIDIARY ORGANS"); "category" — a category
 * heading (`category` names it).
 */
export interface HeadingListPage extends PlaceholderEntity {
  heading: "organ" | "section" | "category";
  /** "On the chart" line, in place of the chart path (organ and group pages) */
  fact?: string;
}

export const headingListPages: HeadingListPage[] = [
  // The principal organs (the ICJ opens its data entry instead)
  {
    entity: "GA",
    entity_long: "General Assembly",
    entity_link: "https://www.un.org/ga/",
    un_principal_organ: ["General Assembly"],
    category: "",
    subcategory: null,
    kind: "body",
    heading: "organ",
    fact: organGroups.organFact,
    links: [
      { label: "General Assembly website", url: "https://www.un.org/ga/" },
    ],
    pdfItem: "GENERAL ASSEMBLY (principal organ)",
  },
  {
    entity: "SC",
    entity_long: "Security Council",
    entity_link: "https://main.un.org/securitycouncil/",
    un_principal_organ: ["Security Council"],
    category: "",
    subcategory: null,
    kind: "body",
    heading: "organ",
    fact: organGroups.organFact,
    links: [
      {
        label: "Security Council website",
        url: "https://main.un.org/securitycouncil/",
      },
    ],
    pdfItem: "SECURITY COUNCIL (principal organ)",
  },
  {
    entity: "ECOSOC",
    entity_long: "Economic and Social Council",
    entity_link: "https://ecosoc.un.org/",
    un_principal_organ: ["Economic and Social Council"],
    category: "",
    subcategory: null,
    kind: "body",
    heading: "organ",
    fact: organGroups.organFact,
    links: [
      {
        label: "Economic and Social Council website",
        url: "https://ecosoc.un.org/",
      },
    ],
    pdfItem: "ECONOMIC AND SOCIAL COUNCIL (principal organ)",
  },
  {
    entity: "Secretariat",
    entity_long: "Secretariat",
    entity_link: "https://www.un.org/about-us/secretariat",
    un_principal_organ: ["Secretariat"],
    category: "",
    subcategory: null,
    kind: "body",
    heading: "organ",
    fact: organGroups.organFact,
    links: [
      {
        label: "Secretariat website",
        url: "https://www.un.org/about-us/secretariat",
      },
    ],
    pdfItem: "SECRETARIAT (principal organ)",
  },
  {
    entity: "Trusteeship Council",
    entity_long: "Trusteeship Council",
    entity_link: "https://www.un.org/about-us/trusteeship-council",
    un_principal_organ: ["Trusteeship Council"],
    category: "",
    subcategory: null,
    kind: "body",
    heading: "organ",
    fact: organGroups.organFact,
    links: [
      {
        label: "Trusteeship Council website",
        url: "https://www.un.org/about-us/trusteeship-council",
      },
    ],
    pdfItem: "TRUSTEESHIP COUNCIL (principal organ)",
  },
  {
    entity: "GA subsidiary organs",
    entity_long: "Subsidiary organs",
    entity_link: "https://www.un.org/en/ga/about/subsidiary/index.shtml",
    un_principal_organ: ["General Assembly"],
    category: "",
    subcategory: null,
    kind: "list",
    heading: "section",
    // only EN available
    links: [
      {
        label: "Subsidiary organs of the General Assembly",
        url: "https://www.un.org/en/ga/about/subsidiary/index.shtml",
      },
    ],
    pdfItem: "SUBSIDIARY ORGANS (General Assembly box heading)",
  },
  {
    entity: "SC subsidiary organs",
    entity_long: "Subsidiary organs",
    entity_link:
      "https://main.un.org/securitycouncil/en/other-subsidiary-organs",
    un_principal_organ: ["Security Council"],
    category: "",
    subcategory: null,
    kind: "list",
    heading: "section",
    links: [
      {
        label: "Subsidiary organs of the Security Council",
        url: "https://main.un.org/securitycouncil/en/other-subsidiary-organs",
      },
    ],
    pdfItem: "SUBSIDIARY ORGANS (Security Council box heading)",
  },
  {
    entity: "ECOSOC subsidiary organs",
    entity_long: "Commissions and other subsidiary organs",
    entity_link: "https://ecosoc.un.org/about-us/ecosoc-subsidiary-bodies",
    un_principal_organ: ["Economic and Social Council"],
    category: "",
    subcategory: null,
    kind: "list",
    heading: "section",
    links: [
      {
        label: "ECOSOC subsidiary bodies",
        url: "https://ecosoc.un.org/about-us/ecosoc-subsidiary-bodies",
      },
    ],
    pdfItem: "COMMISSIONS AND OTHER SUBSIDIARY ORGANS (ECOSOC box heading)",
  },
  {
    // The "Other Bodies" heading (the PDF's note 8: the complete list)
    entity: "ECOSOC other bodies",
    entity_long: "Other bodies",
    entity_link:
      "https://ecosoc.un.org/en/about-us/ecosoc-subsidiary-bodies#adhoc_bodies",
    un_principal_organ: ["Economic and Social Council"],
    category: "Other Bodies and Committees",
    subcategory: null,
    kind: "list",
    heading: "category",
    links: [
      {
        label: "ECOSOC subsidiary bodies",
        url: "https://ecosoc.un.org/en/about-us/ecosoc-subsidiary-bodies#adhoc_bodies",
      },
    ],
    pdfItem: "Other Bodies (note 8: complete list of ECOSOC subsidiary organs)",
  },
  {
    entity: "Secretariat departments and offices",
    entity_long: "Departments and offices",
    entity_link: "https://www.un.org/about-us/secretariat",
    un_principal_organ: ["Secretariat"],
    category: "",
    subcategory: null,
    kind: "list",
    heading: "section",
    links: [
      {
        label: "Secretariat departments and offices",
        url: "https://www.un.org/about-us/secretariat",
      },
    ],
    pdfItem: "DEPARTMENTS AND OFFICES (Secretariat box heading)",
  },
  {
    entity: "Specialized Agencies list",
    entity_long: "Specialized Agencies",
    entity_link: "https://www.un.org/about-us/specialized-agencies",
    un_principal_organ: ["Specialized Agencies"],
    category: "",
    subcategory: null,
    kind: "list",
    heading: "organ",
    links: [
      {
        label: "Specialized agencies",
        url: "https://www.un.org/about-us/specialized-agencies",
      },
    ],
    pdfItem: "SPECIALIZED AGENCIES (column heading)",
  },
  {
    // No UN page lists them: the sidebar has no outbound link
    entity: "Related Organizations",
    entity_long: "Related Organizations",
    entity_link: "",
    un_principal_organ: ["Related Organizations"],
    category: "",
    subcategory: null,
    kind: "body",
    heading: "organ",
    fact: organGroups.other.heading,
    links: [],
    pdfItem: "RELATED ORGANIZATIONS (column heading)",
  },
];

/**
 * Display-label overrides for chips whose internal `entity` id differs from the
 * text shown on the card. Use when two placeholder chips need the same visible
 * label but must stay distinct in entity-name-keyed maps and slugs.
 */
export const chipDisplayNames: Record<string, string> = {
  "GA standing committees and ad hoc bodies":
    "Standing committees and ad hoc bodies",
  "SC standing committees and ad hoc bodies":
    "Standing committees and ad hoc bodies",
  // The PDF's form; the data ids keep a hyphen, as they are URL slugs
  "SRSG-CAAC": "SRSG/CAAC",
  "SRSG-SVC": "SRSG/SVC",
  "SRSG-VAC": "SRSG/VAC",
  // The PDF's label: the Commission is the body, not the future organization
  CTBTO: "CTBTO Preparatory Commission",
};

/**
 * Custom hover-tooltip text for chips, keyed by internal `entity` id.
 * Use for placeholder chips whose visible label is abbreviated (e.g. "Other")
 * and would otherwise have no tooltip. Entities listed here are exempted from
 * `hideTooltipEntities` below.
 */
export const chipTooltips: Record<string, string> = {};

/**
 * Governing bodies, shown inside the sidebar of the entity (or entities) they
 * govern instead of as entries of their own. Keyed by the governing body's
 * data id; values are the data ids of the governed entities. A governing
 * body's own `?entity=` slug resolves to the first governed entity.
 */
export const governingBodies: Record<string, string[]> = {
  "UNDP UNFPA UNOPS EB": ["UNDP", "UNFPA", "UNOPS"],
  "UNICEF EB": ["UNICEF"],
  "WFP EB": ["WFP"],
  TDB: ["UNCTAD"],
  UNEA: ["UNEP"],
  "UN-Habitat Assembly": ["UN-Habitat"],
  "UNU Council": ["UNU"],
  "UNAIDS PCB": ["UNAIDS"],
};

/**
 * Category heading overrides, keyed "PrincipalOrgan|Category". Used where a
 * category holds the members of a class item the PDF prints, so the heading
 * reads as that printed item.
 */
export const categoryDisplayNames: Record<string, string> = {
  "Security Council|Peacekeeping Operations":
    "Peacekeeping operations and special political missions",
  // The PDF's heading ("Other Bodies", note 8)
  "Economic and Social Council|Other Bodies and Committees": "Other Bodies",
};

/**
 * Headings follow the PDF: a category heading the PDF does not print is not
 * shown, and its items stay as an unheaded row in its place (keys
 * "Organ|Category"). PBC and HLPF are shown in boxes of their own
 * (`getJointBodyOrgans`); these keys keep their data heading ("Other
 * Subsidiary Bodies") out of their sidebar paths.
 */
export const unprintedCategoryHeadings = new Set<string>([
  "General Assembly|Other Subsidiary Bodies",
  "Security Council|Committees",
  "Security Council|International Tribunals",
  "Security Council|Other Subsidiary Bodies",
  "Economic and Social Council|Other Subsidiary Bodies",
]);

/**
 * Subcategory headings the PDF does not print: their items join their
 * category's own row (GA, Intergovernmental and Expert Bodies).
 */
export const unprintedSubcategoryHeadings = new Set<string>([
  "Commissions",
  "Assemblies and Councils",
  "Standing Committees and other bodies",
]);

/**
 * Groupings this version adds for entries listed individually, shown as small
 * headings: the Main Committees (a subcategory, small already) and the
 * peacekeeping operations, under the PDF's item name "Peacekeeping operations
 * and special political missions" (keys "Organ|Category").
 */
export const addedGroupHeadings = new Set<string>([
  "Security Council|Peacekeeping Operations",
]);

/**
 * Entities that should always be sorted last within their subcategory.
 */
export const sortLastEntities = new Set([
  "GA standing committees and ad hoc bodies",
  "Special political missions",
]);

/**
 * Entities for which tooltips should not be shown.
 * Automatically includes all "list" placeholders (their chip already shows
 * their full name).
 */
export const hideTooltipEntities = new Set(
  placeholderEntities
    .filter((e) => e.kind === "list")
    .map((e) => e.entity)
    .filter((name) => !(name in chipTooltips)),
);

/**
 * Entities that are affiliated with a parent entity and should:
 * 1. Be sorted immediately after the parent entity (breaking alpha order)
 * 2. Display a subtitle in the tooltip, if set (IBRD, IDA, IFC: "World
 *    Bank Group"; UNCDF and UNV have none, as on the PDF)
 *
 * The affiliated entities are sorted alphabetically among themselves,
 * but always appear after the parent entity.
 */
export const affiliatedEntities: Record<
  string,
  { parent: string; subtitle?: string }
> = {
  UNCDF: { parent: "UNDP" },
  UNV: { parent: "UNDP" },
  UNOSSC: { parent: "UNDP" },
  // Printed on the PDF as bulleted sub-items of WORLD BANK GROUP
  IBRD: { parent: "WORLD BANK GROUP", subtitle: "World Bank Group" },
  IDA: { parent: "WORLD BANK GROUP", subtitle: "World Bank Group" },
  IFC: { parent: "WORLD BANK GROUP", subtitle: "World Bank Group" },
};

/**
 * Entities that should display an empty category section gap above them.
 * This creates visual spacing with a blank category header.
 * Only use this for entities that explicitly need to be visually separated.
 */
export const showEmptyCategoryGap = new Set<string>(["UNPC"]);

/**
 * Organ-specific display category overrides for entities that should be grouped
 * differently depending on where they appear.
 * Key format: "entity|principalOrgan"
 */
export const categoryOverrideForOrgan: Record<string, string> = {
  "UNPC|General Assembly": " ",
  "UNPC|Security Council": "Peacebuilding Commission",
};

/**
 * Organ-specific display subcategory overrides.
 * Use `null` to suppress the subcategory layer for that organ.
 * Key format: "entity|principalOrgan"
 */
export const subcategoryOverrideForOrgan: Record<string, string | null> = {
  "UNPC|Security Council": null,
};

/**
 * Dual-organ entities where category/subcategory should be hidden for specific organs.
 * Key format: "entity|principalOrgan"
 */
export const hideCategoryForOrgan: Set<string> = new Set([]);

/**
 * Category groups that should be omitted from the rendered chart.
 * Use this when a group is intentionally represented by a higher-level link card
 * instead of displaying each underlying entity individually.
 */
export const hiddenDisplayCategoryGroups = [
  {
    principalOrgan: "Security Council",
    category: "Sanctions Committees",
  },
] as const;

/**
 * Custom sort order for specific entities within their category.
 * Higher values appear later. Entities not listed use default alphabetical sorting.
 */
export const entitySortOrder: Record<string, number> = {
  // Secretariat - EOSG first
  EOSG: -1,
  // Security Council - Committees
  MSC: -4,
  CTC: -3,
  "SC standing committees and ad hoc bodies": -2,
  "Sanctions Committees": -1,
};

/**
 * Subcategories with custom sort order within their category.
 * Higher values appear later. Subcategories not listed use order 0 (alphabetical first).
 */
export const subcategorySortOrder: Record<string, number> = {
  // General Assembly - Intergovernmental and Expert Bodies
  Commissions: -1, // First
  "Main Committees": 998, // Second to last
  Committees: 999, // Last
  Other: 999, // Last
};

export interface PrincipalOrganConfig {
  label: string;
  order: number;
  bgColor: string;
  textColor: string;
  sectionHeading?: string; // Optional higher-level heading for the organ
  sectionHeadingLink?: string; // Optional link for the section heading
  borderColor?: string; // Optional border color override
  skipCategoryLayer?: boolean; // If true, render entities directly without category grouping
  smallCategoryHeaders?: boolean; // If true, use smaller category header styling
  noCollapse?: boolean; // If true, always show chips without a collapse toggle
  headingOnly?: boolean; // If true, render as a static heading bar with no collapse, chips, or content
  principalOrgan?: boolean; // One of the six principal organs of the Charter (grouped first, each its own tile)
  detailsEntity?: string; // Data entry whose sidebar the organ's tile opens (when it is not in headingListPages)
}

// NOTE: keys here need to match entity.un_principal_organ
export const principalOrganConfigs: Record<string, PrincipalOrganConfig> = {
  "General Assembly": {
    label: "General Assembly",
    sectionHeading: "SUBSIDIARY ORGANS", // opens the sidebar: headingListPages
    order: 1,
    principalOrgan: true,
    bgColor: "bg-un-system-green",
    textColor: "text-black",
  },
  "Security Council": {
    label: "Security Council",
    sectionHeading: "SUBSIDIARY ORGANS", // opens the sidebar: headingListPages
    order: 2,
    principalOrgan: true,
    bgColor: "bg-un-system-red",
    textColor: "text-black",
    smallCategoryHeaders: true,
  },
  "Economic and Social Council": {
    label: "Economic and Social Council",
    sectionHeading: "COMMISSIONS AND OTHER SUBSIDIARY ORGANS", // headingListPages
    order: 3,
    principalOrgan: true,
    bgColor: "bg-un-system-blue",
    textColor: "text-black",
  },
  Secretariat: {
    label: "Secretariat",
    sectionHeading: "DEPARTMENTS AND OFFICES", // opens the sidebar: headingListPages
    order: 4,
    principalOrgan: true,
    bgColor: "bg-un-system-yellow",
    textColor: "text-black",
    skipCategoryLayer: true,
    noCollapse: true,
  },

  "International Court of Justice": {
    label: "International Court of Justice",
    sectionHeading: "",
    order: 5,
    principalOrgan: true,
    detailsEntity: "ICJ",
    bgColor: "bg-un-system-purple",
    textColor: "text-black",
    skipCategoryLayer: true,
    headingOnly: true,
  },
  "Trusteeship Council": {
    label: "Trusteeship Council",
    sectionHeading: "",
    order: 6,
    principalOrgan: true,
    bgColor: "bg-un-system-brown",
    textColor: "text-black",
    skipCategoryLayer: true,
    headingOnly: true,
  },

  "Related Organizations": {
    label: "Related Organizations",
    sectionHeading: "",
    skipCategoryLayer: true,
    noCollapse: true,
    order: 8,
    bgColor: "bg-gray-300",
    borderColor: "un-system-gray-dark",
    textColor: "text-black",
  },

  "Specialized Agencies": {
    label: "Specialized Agencies", // title opens the sidebar: headingListPages
    sectionHeading: "",
    skipCategoryLayer: true,
    noCollapse: true,
    order: 7,
    // bgColor: "bg-un-system-gray",
    bgColor: "bg-gray-300",
    borderColor: "un-system-gray-dark",
    textColor: "text-black",
  },

  //   Other: {
  //     label: "Other",
  //     order: 998,
  //     bgColor: "bg-gray-300",
  //     textColor: "text-black",
  //   },
  //   "N/A": {
  //     label: "N/A [WIP]",
  //     order: 999,
  //     bgColor: "bg-gray-300",
  //     textColor: "text-gray-600",
  //   },
};

/**
 * URL-friendly slugs for principal organs
 * Used to create shorter, cleaner URLs
 */
export const principalOrganSlugs: Record<string, string> = {
  "General Assembly": "ga",
  "Security Council": "sc",
  "Economic and Social Council": "ecosoc",
  Secretariat: "secretariat",
  "Specialized Agencies": "agencies",
  "International Court of Justice": "icj",
  "Trusteeship Council": "trusteeship",
  "Related Organizations": "related",
  Other: "other",
};

// ============================================================================
// CATEGORIES
// ============================================================================

/**
 * Numbered footnote definitions
 * These are the actual footnote texts that will be displayed at the bottom
 */
export const footnoteDefinitions: Record<number, string> = {
  1: "Member of the United Nations System Chief Executives Board for Coordination (CEB).",
  2: "The United Nations Office for Partnerships is the focal point vis-à-vis the United Nations Foundation, Inc.",
  3: "These organizations are separate and independent from the United Nations. They have been brought into relationship with the United Nations through relationship agreements.",
  4: "The Trusteeship Council suspended operations on 1 November 1994, as Palau, the last United Nations Trust Territory, became independent on 1 October 1994.",
  5: "International Centre for Settlement of Investment Disputes (ICSID) and Multilateral Investment Guarantee Agency (MIGA) are not specialized agencies in accordance with Articles 57 and 63 of the Charter, but are part of the World Bank Group.",
  6: "The secretariats of these organs are part of the United Nations Secretariat.",
  8: "For a complete list of ECOSOC subsidiary organs see un.org/ecosoc.",
  9: "HLPF was established by the General Assembly. Meetings of HLPF are separately convened under the auspices of the General Assembly and of the Economic and Social Council.",
};

/**
 * Category links - maps categories to external URLs shown as a link icon next to the heading
 * Key format: "PrincipalOrgan|Category"
 * Value is the URL to link to
 */
export const categoryLinks: Record<string, string> = {
  "Security Council|Commissions and Investigative Bodies":
    "https://main.un.org/securitycouncil/content/repertoire/commissions-and-investigative-bodies",
  "Security Council|Groups and Panels":
    "https://main.un.org/securitycouncil/en/other-subsidiary-organs",
  //   "Security Council|Representatives, Mediators, Coordinators, and Good Offices":
  //     "https://main.un.org/securitycouncil/content/repertoire/representatives-mediators-coordinators-and-good-offices",
};

/**
 * Category footnotes - maps categories to footnote numbers
 * Key format: "PrincipalOrgan|Category"
 * Value is an array of footnote numbers that apply to this category
 */
export const categoryFootnotes: Record<string, number[]> = {
  "Trusteeship Council": [4],
  "Specialized Agencies": [1, 3],
  "Related Organizations": [3],
  "General Assembly|Funds and Programmes": [1],
  "Economic and Social Council|Regional Commissions": [6],
  "Economic and Social Council|Specialized Agencies": [1, 3],
  "Economic and Social Council|Other Bodies and Committees": [8],
  "Other|Related Organizations": [3],
};

/**
 * Entity-specific footnotes - maps entity short names to footnote numbers
 */
// FIXME: maybe keep in a variable on dataset?
export const entityFootnotes: Record<string, number[]> = {
  HLPF: [9],
  UNCTAD: [1, 6],
  "UN-Habitat": [6],
  UNEP: [6],
  UNHCR: [1],
  UNOPS: [1],
  UNRWA: [1],
  "UN-Women": [1],
  IAEA: [1],
  IOM: [1],
  WTO: [1],
  UNOP: [2],
  UNODC: [1],
  "WORLD BANK GROUP": [5],
};

/**
 * Hierarchical category ordering by principal organ
 * Each principal organ has its own category order
 *
 * Convention:
 * - " " (space) = Fallback for entities without category (shows section with blank header)
 * - To skip category layer entirely for an organ, use `skipCategoryLayer: true` in principalOrganConfigs
 */
export const categoryOrderByPrincipalOrgan: Record<
  string,
  Record<string, number>
> = {
  "General Assembly": {
    "Intergovernmental and Expert Bodies": 1,
    "Funds and Programmes": 2,
    "Research and Training": 3,
    "Other Entities": 4,
    "Other Mechanisms": 5,
    " ": 999, // Fallback for entities without category (shows section, blank header)
  },
  "Security Council": {
    "Commissions and Investigative Bodies": 1,
    Committees: 2,
    "Groups and Panels": 3,
    "International Tribunals": 4,
    "Peacekeeping Operations": 5,
    "Special Political Missions and Other Political Presences": 6,
    // "Representatives, Mediators, Coordinators, and Good Offices": 7,
    "Working Groups": 8,
    "Peacebuilding Commission": 10,
    " ": 999, // Fallback for entities without category
  },
  "Economic and Social Council": {
    "Functional Commissions": 1,
    "Regional Commissions": 2,
    "Other Bodies and Committees": 3,
    "Research and Training": 4,
    "Specialized Agencies": 5,
    TBD: 999, // Fallback for entities without category
  },
  Secretariat: {
    "": 999, // Fallback for entities without category
  },
  // ICJ and Trusteeship Council use skipCategoryLayer in principalOrganConfigs
  "Related Organizations": {
    " ": 999, // Fallback for entities without category
  },
  //   Other: {
  //     "Related Organizations": 1,
  //     " ": 999, // Fallback for entities without category
  //   },
  //   "N/A": {
  //     "Related Organizations": 1,
  //     " ": 999, // Fallback for entities without category
  //   },
};

/**
 * Whether the "review needed" red ring highlights are shown by default.
 * Toggle at runtime with the R key. Set to false to hide them on initial load.
 */
export const defaultShowReviewBorders = false;
