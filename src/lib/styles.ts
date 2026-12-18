/**
 * Centralized styling constants for the UN System Chart Navigator.
 *
 * Organized by component/layout level so visual adjustments happen in one place.
 * All values are Tailwind utility class strings consumed via `className={...}`.
 *
 * Hierarchy:
 *   appHeader → filterControls → layout
 *   organSection → categorySection → subcategorySection
 *   entityChip
 *   entityModal
 */

import { typography } from "@un-eosg/ui/typography";

// ─── Keyboard focus ────────────────────────────────────────────────────────────

/**
 * Focus-visible ring of the package's Chip and Button (`@un-eosg/ui`): a
 * `--spacing-focus-ring` (3px) ring in UN Blue at 50%, no offset. Keyboard
 * focus only; a mouse click shows nothing. Elements without it get the global
 * fallback in globals.css (the package's 2px UN Blue outline, 2px offset).
 */
export const focusRing =
  "focus-visible:ring-(length:--spacing-focus-ring) focus-visible:ring-un-blue/50 focus-visible:outline-none";

// ─── Application header (fixed top bar) ────────────────────────────────────

export const appHeader = {
  /** The package header, fixed across the viewport, padded like the page */
  bar: "fixed inset-x-0 top-0 px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Its inner row, as wide as the page column */
  inner: "max-w-7xl",
};

/** The package footer, bled out of the body's horizontal padding */
export const appFooter = {
  bleed: "mt-auto -mx-4 sm:-mx-6 md:-mx-10 lg:-mx-12 xl:-mx-16",
  /** On the footer itself: the page's padding */
  footer: "px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Its inner column, as wide as the page column */
  inner: "max-w-7xl",
};

// ─── Filter controls bar (fixed below header) ───────────────────────────────

export const filterControls = {
  /** Outer gradient bar: in the page flow after the title, then sticky
   *  under the header. It bleeds into the page padding; its short faded bottom
   *  has its own space, so at rest it covers no content */
  bar: "sticky top-(--header-h) z-30 -mx-4 bg-[linear-gradient(to_bottom,white_calc(100%-1.25rem),transparent)] px-4 pt-3 pb-5 sm:-mx-6 sm:px-6 md:-mx-10 md:px-10 lg:-mx-12 lg:px-12 xl:-mx-16 xl:px-16",
  /** Inner flex row */
  inner:
    "mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 lg:flex-nowrap lg:gap-2",
  /** The search field (package SearchInput): the row's height; 16px text on
   *  phones so iOS does not zoom */
  search: "h-10 text-base sm:text-sm",
  /** Row buttons (package Button, outline, lg): icon-only below 1024 px */
  button: "px-3 has-[>svg]:px-3 font-normal",
  /** The PDF link (package Button, lg): the row's most prominent control,
   *  UN Blue fill (the AA text shade, white text) and labelled at every
   *  width. The site maps no `primary` colour, so the fill is set here */
  pdfButton:
    "gap-1.5 bg-un-blue-text px-3 font-medium text-white hover:bg-un-blue-shade has-[>svg]:px-3 lg:px-4",
  /** The view control's slot: after the search field from 1024 px, else its own row */
  filters: "order-last flex basis-full lg:order-none lg:basis-auto",
  /** The view control (a radio group), in the look of the package's
   *  SegmentedControl, at the row's height */
  segments:
    "flex h-10 shrink-0 items-stretch gap-0.5 rounded-md border border-border bg-secondary p-0.5 text-xs sm:text-sm",
  /** One segment of the view control (a radio) */
  segment:
    "flex cursor-pointer items-center rounded-sm px-2.5 whitespace-nowrap text-neutral-text transition-colors select-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-un-blue sm:px-3 data-[state=checked]:bg-un-white data-[state=checked]:text-foreground data-[state=checked]:shadow-sm",
  /** Status line under the controls row while a view is selected */
  status: "mb-3 text-sm leading-snug text-gray-600 sm:mb-4",
  /** The view's plain note, under the status line */
  note: "-mt-2 mb-3 text-sm leading-snug text-gray-600 sm:-mt-3 sm:mb-4",
};

// ─── Page layout ─────────────────────────────────────────────────────────────

export const layout = {
  /** The home page's main column: starts under the fixed header */
  homeMain:
    "w-full grow pt-[calc(var(--header-h)+2rem)] pb-3 sm:pb-4 md:pb-5 md:pt-[calc(var(--header-h)+2.5rem)] lg:pb-6 xl:pb-8",
  /** The home page's title and intro (as open.un.org's PageHeading) */
  heading: "max-w-3xl",
  title: "mb-2 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl",
  intro: "text-base leading-relaxed text-gray-700",
  /** A text page's main column (About): under the fixed header */
  pageMain:
    "mx-auto w-full max-w-3xl flex-1 pt-[calc(var(--header-h)+2.5rem)] pb-16",
  /** Horizontal page padding — matches header and filter bar */
  pagePadding: "px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Max-width centring container */
  maxWidth: "mx-auto w-full max-w-7xl",
  /** The two groups of sections (principal organs; agencies and related
   *  organizations), apart from each other */
  groups: "space-y-10 sm:space-y-12",
  /** A group's label, as the Chart's "PRINCIPAL ORGANS" */
  groupHeading:
    "mb-3 text-lg leading-tight font-semibold tracking-tight text-gray-900 sm:mb-4 sm:text-xl",
  /** Vertical gap between principal organ sections */
  organSectionSpacing: "space-y-4 sm:space-y-5",
  /** Empty-state wrapper */
  emptyState: "py-20 text-left",
  /** Empty-state message text */
  emptyStateText: "text-lg text-gray-500",
};

// ─── Principal Organ section ──────────────────────────────────────────────────

/** A body joined to two principal organs (PBC, HLPF): its own small box,
 *  as on the Chart (fills and the two-colour accent set inline); the boxes
 *  stand side by side in one row after the General Assembly */
export const jointBox = {
  row: "flex flex-wrap items-start gap-2 sm:gap-3",
  box: "w-fit border-l-[6px] px-3 py-2.5 sm:px-3.5",
};

export const organSection = {
  /** Entrance animation on the outer wrapper (CSS, so it runs before
   *  hydration; Motion's layout motion takes over after it) */
  wrapper: "animate-in fade-in slide-in-from-bottom-4",
  /** Clickable heading strip (border-color set inline via CSS var) */
  headingRow: `group flex items-start border-l-[6px] bg-white/10 px-3 py-2 select-none sm:px-3.5 sm:py-2.5 ${focusRing} focus-visible:ring-inset`,
  /** A section: the organ's tile, then its box */
  layout: "grid grid-cols-1 items-start gap-1.5",
  /** A principal organ's own tile (fill and accent set inline), as the
   *  Chart's left column */
  organTile: "justify-self-start border-l-[6px] px-3 py-2",
  /** The organ's name in its tile */
  organName:
    "text-base leading-tight font-bold tracking-wide text-black uppercase sm:text-lg",
  /** The title of a box that is not an organ's ("SPECIALIZED AGENCIES"):
   *  it ranks with the organ names, so it has their size */
  boxTitle:
    "text-base leading-tight font-bold tracking-wide text-gray-900 uppercase sm:text-lg",
  /** The label of an organ's box ("SUBSIDIARY ORGANS"): a level under the
   *  organ's name, as the Chart's box labels */
  boxLabel:
    "text-xs leading-tight font-semibold tracking-wider text-gray-600 uppercase sm:text-sm",
  /** h2 — principal organ name (e.g. "General Assembly") */
  title:
    "text-base leading-tight font-bold tracking-normal text-black uppercase sm:text-[1.25rem] md:text-[1.45rem]",
  /** h3 — sectionHeading from principalOrganConfigs (e.g. "SUBSIDIARY ORGANS"), rendered inside the heading row above the content area */
  subtitle:
    "text-xs font-medium tracking-norma; text-gray-400 uppercase sm:text-sm",
  /** Collapse/expand icon button wrapper (absolute positioned) */
  collapseButtonWrapper: "absolute top-3 right-3 sm:top-3.5 sm:right-3.5",
  /** Collapse/expand icon button */
  collapseButton:
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/80 text-gray-700 shadow-[0_6px_14px_rgba(0,0,0,0.05)] backdrop-blur-sm transition-[transform,box-shadow] duration-200 group-hover:scale-110 group-hover:shadow-[0_8px_20px_rgba(0,0,0,0.10)]",
  /** Left accent border on the content area */
  contentBorder: "border-l-[6px]",
  /**
   * Content area below the heading row (padding only — no top by design historically).
   * pt controls the gap between the sectionHeading subtitle (e.g. "SUBSIDIARY ORGANS")
   * and the first row of chips/categories. Keep pt in sync with subcategorySection.wrapper (mt-2).
   */
  content: "px-3 pt-2 pb-3 sm:px-3.5 sm:pb-4",
  /** Vertical spacing between sibling category blocks within an expanded organ */
  categorySpacing: "space-y-2.5",
  /**
   * Chip row used when the section is collapsed (preview mode, tighter gap).
   * The mobile gap is 4px, not 3px, on purpose: chips are 20px tall, so a 3px
   * gap puts adjacent rows 23px apart centre-to-centre and misses WCAG 2.2
   * 2.5.8's 24px spacing exception by 1px. 4px lands exactly on it.
   */
  collapsedChipRow: "flex flex-wrap gap-1",
  /** Chip row used when skipCategoryLayer is set — no category headers, slightly looser gap */
  skipCategoryChipRow: "flex flex-wrap gap-1 sm:gap-1.5",
};

// ─── Heading that opens the sidebar of an external list (HeadingDetailsButton)

/** Footnote mark (a tooltip trigger, reachable by Tab) */
export const footnoteMark = `ml-[0.1em] cursor-help rounded-sm text-[0.65em] font-normal text-slate-500 normal-case ${focusRing}`;

export const headingDetails = {
  /** Inherits the heading's font, case and colour; reads as the heading text */
  button: `inline cursor-pointer touch-manipulation rounded-sm text-left [font:inherit] [letter-spacing:inherit] [text-transform:inherit] hover:underline ${focusRing}`,
};

// ─── Category section (h2 within a principal organ) ──────────────────────────

export const categorySection = {
  /**
   * Category label (e.g. "Funds & Programmes"). Spacing below the label is
   * handled by subcategorySection.wrapper for the first subcategory, and
   * by the flex gap on the CategorySection wrapper for direct chip rows.
   */
  header: "text-sm font-medium tracking-normal text-gray-800",
  /** Compact variant — enabled per-organ via `smallCategoryHeaders` config */
  headerSmall: "mb-1 text-xs font-medium text-gray-700 sm:text-sm",
};

// ─── Subcategory section (h3 nested within a category) ───────────────────────

export const subcategorySection = {
  /**
   * Top spacing that separates this subcategory from the previous sibling
   * (either the category chip row or another subcategory). Keep in sync with
   * organSection.content pt value so indentation levels feel consistent.
   */
  wrapper: "mt-2",
  /** h3 subcategory label — spacing below pushes chips away from the label */
  header: "mb-1 text-xs font-normal text-gray-500",
};

// ─── Entity chip (small round pill shown in EntitiesContainer) ───────────────

export const entityChip = {
  /**
   * Standard chip — used in expanded category views (EntitiesContainer).
   * Color classes (`customBgColor`, `customTextColor`) are applied separately.
   */
  base: `${focusRing} tracking-0 cursor-pointer touch-manipulation px-3 py-1.25 text-[11px] leading-none font-medium shadow-[0_3px_8px_rgba(0,0,0,0.03)] hover:scale-[1.05] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] hover:brightness-90 active:scale-95 sm:px-3.5 sm:py-1.5 sm:text-xs`,
  /**
   * Bordered chip variant — used in collapsed organ preview rows.
   * Slightly smaller padding and adds a faint border.
   */
  /** A Chart footnote mark inside a chip: plain text (the chip is the
   *  button; the sidebar lists the notes) */
  mark: "ml-[0.15em] align-super text-[0.7em] leading-none font-normal opacity-70",
  withBorder: `${focusRing} tracking-0 cursor-pointer touch-manipulation rounded-full border border-black/10 px-2.5 py-1 text-[10px] leading-none font-medium shadow-[0_3px_8px_rgba(0,0,0,0.03)] hover:scale-[1.05] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] hover:brightness-90 active:scale-95 sm:px-3 sm:py-1.25 sm:text-[11px]`,
  /** Flex row that wraps chips */
  container: "flex flex-wrap gap-1 sm:gap-1.5",
  /** The chip of a body joined to two organs (PBC, HLPF) */
  jointWrapper: "inline-flex min-w-0 items-center rounded-full",
  /** The tiles of its organs while the chip is hovered or focused */
  jointTarget: "outline-2 outline-offset-2 outline-un-blue",
  /** The chip whose sidebar is open: a dark ring with a white gap, as the
   *  package's selected treemap tile */
  selected: "relative z-10 outline-2 outline-offset-2 outline-foreground",
  /** A parent and its affiliated entities (WORLD BANK GROUP, IBRD, IDA, IFC):
   *  one segmented bar that never breaks across lines */
  cluster: "inline-flex shrink-0 whitespace-nowrap",
  /** Chip an unchecked filter would remove, while it is hovered or focused */
  dimmed: "opacity-50",
  /** An organ tile: the hover preview fades (no jump) */
  fade: "transition-[opacity,scale,box-shadow,filter] duration-200 ease-out motion-reduce:transition-none",
  /** Every chip: hover and press ease. Its opacity (the preview's dimming, a
   *  press, leaving and entering) is Motion's (ChipButton), so CSS must not
   *  transition it too */
  chipEase:
    "transition-[scale,box-shadow,filter] duration-200 ease-out motion-reduce:transition-none",
};

// ─── Entity modal (slide-over panel) ─────────────────────────────────────────

export const entityModal = {
  /** The drawer (package DetailDrawer): its width as a modal drawer (below
   *  1024 px) and a short slide-in. As a side panel it is full height, its
   *  width --detail-panel-width (globals.css) */
  panel:
    "duration-200 ease-out data-[state=open]:animate-in data-[state=open]:slide-in-from-right motion-reduce:animate-none sm:w-2/3 sm:min-w-100 md:w-1/2 data-[detail-drawer-layout=side]:shadow-none",
  /** Key facts under the header: each at its natural width, side by side
   *  while they fit (no half-width grid cells) */
  facts: "flex flex-wrap gap-x-10 gap-y-4",
  /** The panel body (the package shell's one scroll container) */
  scroll: "px-5 pt-5 pb-10 sm:px-6",
  /** "Link copied!" under the share control (as open.un.org) */
  copied:
    "absolute end-0 top-full z-10 mt-2 rounded-md border border-border bg-background px-3 py-1.5 text-sm whitespace-nowrap text-foreground shadow-lg",
  /** The entity's logo, above its key facts */
  logo: "h-10 w-auto max-w-40 sm:h-12",
  /** Small entity acronym (governing bodies) */
  acronym: typography.caption,
  /** Section headings inside the panel ("Links", "Governing body", "Notes"):
   *  every section uses this one style (as the mandates panel) */
  subHeader: `${typography.subTitle} mb-3`,
  /** A heading inside a section (the two kinds of notes): an eyebrow, as a
   *  field label, so it reads one level below the section heading */
  subSubHeader: `${typography.eyebrow} mb-2 text-muted-foreground`,
  /** Field label above a value (hidden Leadership block) */
  fieldLabel: `${typography.eyebrow} text-muted-foreground`,
  /** Pill badge (used for leadership level, tags) */
  badge:
    "inline-block rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground",
  /** A list of outbound links: rows split by hairlines */
  linkList: "-mx-2 divide-y divide-border",
  /** One outbound link row (website, reports, external list, …) */
  linkItem:
    "flex touch-manipulation items-center gap-3 rounded-md px-2 py-2.5 transition-colors duration-150 hover:bg-accent",
  /** Its icon */
  linkIcon: "shrink-0 text-un-blue-text",
  /** Its label */
  linkLabel: `${typography.body} min-w-0 font-medium text-un-blue-text`,
  /** Host shown after an outbound link's label (e.g. "un.org"), only where
   *  it differs from the entry's own website */
  linkHost: `ms-auto shrink-0 ps-3 ${typography.caption}`,
  /** Social profiles: compact links in one wrapping row */
  socialList: "flex flex-wrap gap-2",
  socialItem:
    "inline-flex touch-manipulation items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors duration-150 hover:border-un-blue hover:text-un-blue-text",
  /** "On the chart" path line (organ › heading › category) */
  chartPath: `${typography.body} text-foreground`,
  /** Disclaimer beneath the outbound link(s) of an external list */
  disclaimer: `rounded-lg border border-border bg-muted px-4 py-3 ${typography.body} text-foreground`,
  /** Sourced lines of the selected view in the sidebar */
  filterLines: `space-y-1.5 ${typography.body} text-foreground`,
  /** The notes: small, muted, one per line */
  notes: `list-disc space-y-1 ps-4 ${typography.caption}`,
  /** The Chart's numbered notes, with the Chart's own numbers */
  chartNotes: `space-y-1.5 ${typography.caption}`,
  chartNote: "flex gap-2",
  chartNoteNumber: "w-3 shrink-0 text-right font-medium tabular-nums",
  /** The panel's content: sections apart, a hairline between them, 24 px
   *  either side (as the mandates panel; the package's DetailSection uses
   *  32 px, which left the headings floating between sections) */
  body: "space-y-6 [&>*+*]:border-t [&>*+*]:border-border [&>*+*]:pt-6",
};

// ─── Further resources (cards at the foot of the home page) ──────────────────

export const furtherResources = {
  /** The section, below the footnotes */
  section: "mt-8",
  /** Its heading */
  heading: `${typography.subTitle} mb-3`,
  /** One card per tool, side by side from sm */
  list: "grid gap-3 sm:grid-cols-3",
  /** A card: the whole card is the link */
  card: "group flex h-full flex-col gap-1.5 rounded-lg border border-border bg-background p-4 transition-colors duration-150 hover:border-un-blue",
  /** Title row: the name and the outbound icon */
  top: "flex items-start justify-between gap-3",
  title: `${typography.body} font-medium text-foreground group-hover:text-un-blue-text`,
  icon: "mt-0.5 size-4 shrink-0 text-muted-foreground group-hover:text-un-blue-text",
  description: `${typography.body} text-muted-foreground`,
  /** The site's host, at the foot of the card */
  host: `mt-auto pt-1 ${typography.caption}`,
};

/** The lines from the chip of a body joined to two organs (PBC, HLPF) to
 *  its organs' tiles while the chip is hovered or focused: over the chart,
 *  under the controls row (z-30) and the header */
export const jointConnector = {
  svg: "pointer-events-none fixed inset-0 z-20 h-full w-full overflow-visible",
  line: "fill-none stroke-un-blue stroke-[1.5] opacity-80",
  dot: "fill-un-blue",
} as const;
