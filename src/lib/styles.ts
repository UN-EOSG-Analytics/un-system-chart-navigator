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

// ─── Application header (fixed top bar) ────────────────────────────────────

export const appHeader = {
  /** The package header, fixed across the viewport, padded like the page */
  bar: "fixed inset-x-0 top-0 [view-transition-name:site-header] px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Its inner row, as wide as the page column */
  inner: "max-w-7xl",
};

/** The package footer, bled out of the body's horizontal padding */
export const appFooter = {
  bleed:
    "mt-auto [view-transition-name:site-footer] -mx-4 sm:-mx-6 md:-mx-10 lg:-mx-12 xl:-mx-16",
  /** On the footer itself: the page's padding */
  footer: "px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Its inner column, as wide as the page column */
  inner: "max-w-7xl",
};

// ─── Filter controls bar (fixed below header) ───────────────────────────────

export const filterControls = {
  /** Outer fixed gradient bar */
  bar: "fixed top-(--header-h) right-0 left-0 z-30 [view-transition-name:controls] bg-linear-to-b from-white from-55% to-transparent px-4 pt-3 pb-10 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Inner flex row */
  inner:
    "mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 lg:flex-nowrap lg:gap-2",
  /** The search field (package SearchInput): the row's height; 16px text on
   *  phones so iOS does not zoom */
  search: "h-10 text-base sm:text-sm",
  /** Row buttons (package Button, outline, lg): icon-only below 1024 px */
  button: "px-3 has-[>svg]:px-3 font-normal",
  /** A pressed row button (Collapse all) */
  buttonActive: "border-un-blue text-un-blue-text",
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
  /** The home page's main column: starts under the fixed header and controls */
  homeMain:
    "w-full grow pt-[calc(var(--header-h)+6.5rem)] pb-3 sm:pb-4 md:pb-5 lg:pt-[calc(var(--header-h)+5rem)] lg:pb-6 xl:pb-8",
  /** A text page's main column (About): under the fixed header */
  pageMain:
    "mx-auto w-full max-w-3xl flex-1 pt-[calc(var(--header-h)+2.5rem)] pb-16",
  /** Horizontal page padding — matches header and filter bar */
  pagePadding: "px-4 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Max-width centring container */
  maxWidth: "mx-auto w-full max-w-7xl",
  /** Vertical gap between principal organ sections */
  organSectionSpacing: "space-y-4 sm:space-y-5",
  /** Empty-state wrapper */
  emptyState: "py-20 text-left",
  /** Empty-state message text */
  emptyStateText: "text-lg text-gray-500",
};

// ─── Keyboard focus ────────────────────────────────────────────────────────────

/**
 * Focus-visible ring of the package's Chip and Button (`@un-eosg/ui`): a
 * `--spacing-focus-ring` (3px) ring in UN Blue at 50%, no offset. Keyboard
 * focus only; a mouse click shows nothing. Elements without it get the global
 * fallback in globals.css (the package's 2px UN Blue outline, 2px offset).
 */
export const focusRing =
  "focus-visible:ring-(length:--spacing-focus-ring) focus-visible:ring-un-blue/50 focus-visible:outline-none";

// ─── Principal Organ section ──────────────────────────────────────────────────

export const organSection = {
  /** Entrance animation on the outer wrapper */
  wrapper: "animate-in fade-in slide-in-from-bottom-4",
  /** Clickable heading strip (border-color set inline via CSS var) */
  headingRow: `group flex items-start border-l-[6px] bg-white/10 px-3 py-2 select-none sm:px-3.5 sm:py-2.5 ${focusRing} focus-visible:ring-inset`,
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
  /** Small "opens a panel" mark after the heading text */
  icon: "ml-[0.2em] inline-block h-[0.85em] w-[0.85em] shrink-0 -translate-y-[0.1em] align-middle opacity-70",
};

// ─── Category section (h2 within a principal organ) ──────────────────────────

export const categorySection = {
  /**
   * Category label (e.g. "Funds & Programmes"). Spacing below the label is
   * handled by subcategorySection.wrapper for the first subcategory, and
   * by the flex gap on the CategorySection wrapper for direct chip rows.
   */
  header: "text-sm font-normal tracking-normal text-gray-700",
  /** Compact variant — enabled per-organ via `smallCategoryHeaders` config */
  headerSmall: "mb-1 text-xs font-normal text-gray-500 sm:text-sm",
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
  header: "mb-1 text-xs font-normal text-gray-400",
};

// ─── Entity chip (small round pill shown in EntitiesContainer) ───────────────

export const entityChip = {
  /**
   * Standard chip — used in expanded category views (EntitiesContainer).
   * Color classes (`customBgColor`, `customTextColor`) are applied separately.
   */
  base: `${focusRing} tracking-0 cursor-pointer touch-manipulation px-3 py-1.25 text-[11px] leading-none font-medium shadow-[0_3px_8px_rgba(0,0,0,0.03)] hover:scale-[1.05] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] hover:brightness-90 active:scale-95 active:opacity-70 sm:px-3.5 sm:py-1.5 sm:text-xs`,
  /**
   * Bordered chip variant — used in collapsed organ preview rows.
   * Slightly smaller padding and adds a faint border.
   */
  withBorder: `${focusRing} tracking-0 cursor-pointer touch-manipulation rounded-full border border-black/10 px-2.5 py-1 text-[10px] leading-none font-medium shadow-[0_3px_8px_rgba(0,0,0,0.03)] hover:scale-[1.05] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] hover:brightness-90 active:scale-95 active:opacity-70 sm:px-3 sm:py-1.25 sm:text-[11px]`,
  /** Flex row that wraps chips */
  container: "flex flex-wrap gap-1 sm:gap-1.5",
  /** A placement of a body shown under two organs (PBC, HLPF) */
  jointWrapper:
    "inline-flex min-w-0 items-center gap-1.5 rounded-full transition-colors",
  /** Both placements of the body while one is hovered/focused or its sidebar is open */
  jointLinked: "bg-white outline-2 outline-un-blue",
  /** Chip an unchecked filter would remove, while it is hovered or focused */
  dimmed: "opacity-50",
  /** Every chip: the hover preview fades (no jump) */
  fade: "transition-[opacity,scale,box-shadow,filter] duration-200 ease-out motion-reduce:transition-none",
};

// ─── Entity modal (slide-over panel) ─────────────────────────────────────────

export const entityModal = {
  /** The drawer (package DetailDrawer): its width, and a short slide-in */
  panel:
    "duration-200 ease-out data-[state=open]:animate-in data-[state=open]:slide-in-from-right motion-reduce:animate-none sm:w-2/3 sm:min-w-100 md:w-1/2 lg:w-1/3 lg:min-w-125",
  /** The panel body (the package shell's one scroll container) */
  scroll: "px-5 pt-5 pb-8 sm:px-7",
  /** Small entity acronym label above a governing body's name */
  acronym: `${typography.eyebrow} text-muted-foreground`,
  /** Section headings inside the panel ("Overview", "Links", "Socials") */
  subHeader: `${typography.subTitle} mb-3`,
  /** Field label above a value ("Headquarters", "Principal Organ") */
  fieldLabel: `${typography.eyebrow} text-muted-foreground`,
  /** Pill badge (used for leadership level, tags) */
  badge:
    "inline-block rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground",
  /** Clickable link row (website, socials, reports, etc.) */
  linkItem:
    "-ms-1 flex touch-manipulation items-center gap-3 rounded-lg py-2 ps-2 pe-3 text-un-blue-text transition-colors duration-200 hover:bg-accent",
  /** Host shown after an outbound link's label (e.g. "www.un.org") */
  linkHost: `ms-auto shrink-0 ps-3 ${typography.caption}`,
  /** "On the chart" path line (organ › heading › category) */
  chartPath: `${typography.body} text-foreground`,
  /** Disclaimer beneath the outbound link(s) of an external list */
  disclaimer: `rounded-lg border border-border bg-muted px-5 py-3 ${typography.body} text-foreground`,
  /** One governing body inside the entity sidebar */
  governingBody: "-ms-1 rounded-lg border border-border px-4 py-3",
  /** Governing body name */
  governingBodyName: "text-base leading-snug font-medium text-foreground",
  /** Sourced lines of the selected view in the sidebar */
  filterLines: `space-y-1.5 ${typography.body} text-foreground`,
  /** The panel's content: sections apart, a hairline between them (as the
   *  package's DetailSection) */
  body: "space-y-8 [&>*+*]:border-t [&>*+*]:border-border [&>*+*]:pt-8",
};
