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

// ─── Prototype bar (fixed strip above the header; tooling) ──────────────────
// Its height is --proto-bar-h in globals.css; the header, the filter bar and
// the page top padding add it. Remove both together when the prototype ends.

export const prototypeBar = {
  bar: "fixed top-0 right-0 left-0 z-45 h-(--proto-bar-h) bg-[#1b1a17] px-4 text-white sm:px-6 md:px-10 lg:px-12 xl:px-16",
  inner: "mx-auto flex h-full w-full max-w-7xl items-center gap-1.5",
  /** The version links: scroll sideways with a fade cue on small screens. */
  scroller:
    "flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pe-6 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none] sm:[mask-image:none] [&::-webkit-scrollbar]:hidden",
  tag: "me-1 flex shrink-0 items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-white/55 uppercase",
  link: "inline-flex h-6 shrink-0 cursor-pointer items-center rounded-full px-3 text-xs whitespace-nowrap text-white/80 ring-1 ring-white/15 transition-colors duration-150 ring-inset hover:bg-white/10 hover:text-white aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-[#1b1a17]",
  linkActive:
    "bg-white font-semibold text-[#1b1a17] hover:bg-white hover:text-[#1b1a17]",
};

// ─── Application header (fixed top bar) ────────────────────────────────────

export const appHeader = {
  /** Outer fixed strip */
  bar: "fixed top-(--proto-bar-h) right-0 left-0 z-40 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Inner max-width row */
  inner:
    "mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3",
  /** Bold portion of "System Chart" */
  titleBold:
    "text-[1.25rem] leading-none font-bold tracking-[-0.05em] text-slate-950 transition-colors group-hover:text-un-blue sm:text-[1.8rem]",
  /** Light portion of "Navigator" */
  titleLight:
    "text-[1.25rem] leading-none font-light tracking-[-0.05em] text-slate-950 transition-colors group-hover:text-un-blue sm:text-[1.8rem]",
  /** "Preview" badge chip */
  previewBadge:
    "self-start cursor-default rounded border border-un-blue/30 bg-un-blue/8 px-1.5 py-0.5 text-[0.6rem] font-semibold tracking-widest text-un-blue uppercase",
};

// ─── Filter controls bar (fixed below header) ───────────────────────────────

export const filterControls = {
  /** Outer fixed gradient bar */
  bar: "fixed top-[calc(3.5rem+var(--proto-bar-h))] right-0 left-0 z-30 bg-linear-to-b from-white from-55% to-transparent px-4 pt-3 pb-10 sm:px-6 md:px-10 lg:px-12 xl:px-16",
  /** Inner flex row */
  inner: "mx-auto flex w-full max-w-7xl items-center gap-2 lg:gap-2",
  /** Shared base for icon/text toggle buttons (expand-all, PDF link) */
  iconButton:
    "relative flex h-10 shrink-0 touch-manipulation items-center gap-2 rounded-lg border px-3 text-sm transition-colors",
  /** Active / selected state for icon buttons */
  iconButtonActive: "border-un-blue bg-white text-un-blue hover:bg-un-blue/5",
  /** Inactive / default state for icon buttons */
  iconButtonInactive:
    "border-slate-300 bg-white text-slate-400 hover:border-un-blue hover:text-un-blue",
};

// ─── Page layout ─────────────────────────────────────────────────────────────

export const layout = {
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

// ─── Principal Organ section ──────────────────────────────────────────────────

export const organSection = {
  /** Entrance animation on the outer wrapper */
  wrapper: "animate-in fade-in slide-in-from-bottom-4",
  /** Clickable heading strip (border-color set inline via CSS var) */
  headingRow:
    "group flex items-start border-l-[6px] bg-white/10 px-3 py-2 select-none sm:px-3.5 sm:py-2.5",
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
  base: "tracking-0 cursor-pointer touch-manipulation px-3 py-1.25 text-[11px] leading-none font-medium shadow-[0_3px_8px_rgba(0,0,0,0.03)] hover:scale-[1.05] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] hover:brightness-90 active:scale-95 active:opacity-70 sm:px-3.5 sm:py-1.5 sm:text-xs",
  /**
   * Bordered chip variant — used in collapsed organ preview rows.
   * Slightly smaller padding and adds a faint border.
   */
  withBorder:
    "tracking-0 cursor-pointer touch-manipulation rounded-full border border-black/10 px-2.5 py-1 text-[10px] leading-none font-medium shadow-[0_3px_8px_rgba(0,0,0,0.03)] hover:scale-[1.05] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] hover:brightness-90 active:scale-95 active:opacity-70 sm:px-3 sm:py-1.25 sm:text-[11px]",
  /** Flex row that wraps chips */
  container: "flex flex-wrap gap-1 sm:gap-1.5",
};

// ─── Entity modal (slide-over panel) ─────────────────────────────────────────

export const entityModal = {
  /** Fixed backdrop */
  backdrop:
    "fixed inset-0 z-50 flex items-center justify-end bg-black/50 transition-all duration-300 ease-out",
  /** Side panel */
  panel:
    "h-full w-full overscroll-contain bg-white shadow-2xl transition-transform duration-300 ease-out sm:w-2/3 sm:min-w-100 md:w-1/2 lg:w-1/3 lg:min-w-125",
  /** Sticky header bar inside the panel */
  header: "relative border-b border-gray-200 px-6 py-4",
  /** Small entity acronym label above the title (e.g. "UNICEF") */
  acronym: "text-xs font-semibold tracking-widest text-gray-400 uppercase",
  /** Full entity name title (h2) */
  title: "text-2xl leading-tight font-bold text-gray-900",
  /** Section sub-headers inside the modal ("Overview", "Links", "Socials") */
  subHeader:
    "mb-3 text-sm font-semibold tracking-widest text-gray-700 uppercase",
  /** Field label above a value ("Headquarters", "Principal Organ") */
  fieldLabel: "text-xs font-medium tracking-widest text-gray-400 uppercase",
  /** Pill badge (used for leadership level, tags) */
  badge:
    "inline-block rounded-full bg-gray-200 px-3 py-1 text-sm font-medium text-gray-800",
  /** Clickable link row (website, socials, reports, etc.) */
  linkItem:
    "-ml-1 flex touch-manipulation items-center gap-3 rounded-lg py-2 pr-3 pl-2 text-un-blue transition-opacity duration-200 hover:bg-un-blue/10",
  /** Scrollable body content area */
  body: "space-y-6 px-5 pt-4 pb-6 sm:px-7 sm:pt-5 sm:pb-8",
};

// ─── Prototype lenses (?view=types|organizations|organs) ─────────────────────
// The Results look (editorial titles, light figures, warm bands, cards).

export const lens = {
  main: "w-full grow pt-[calc(5.5rem+var(--proto-bar-h))] pb-16 sm:pt-[calc(6.5rem+var(--proto-bar-h))]",
  container: "mx-auto flex w-full max-w-7xl flex-col",
  eyebrow:
    "text-xs leading-4 font-semibold tracking-[0.12em] text-[var(--data-ink-soft)] uppercase",
  display:
    "mt-2 max-w-4xl text-[clamp(2.25rem,1.2rem+3vw,3.5rem)] leading-[1.05] font-light tracking-[-0.025em] text-[#1a1a1a]",
  displayLead: "font-bold",
  intro:
    "mt-4 max-w-3xl text-base leading-relaxed font-light text-slate-700 sm:text-lg",
  note: "mt-2 max-w-3xl text-xs leading-relaxed text-[var(--data-ink-soft)]",
  link: "text-[#00699b] underline decoration-1 underline-offset-2 hover:decoration-2",
  /** The warm band that holds the glance (mini-map). */
  glance: "mt-8 rounded-[24px] bg-[var(--surface-warm)] p-3 sm:p-5",
  glanceHead:
    "mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1",
  glanceTitle: "text-base font-semibold text-[#1a1a1a]",
  bandTitle:
    "mt-14 flex items-baseline gap-3 border-t border-[var(--data-track)] pt-4 text-xs font-semibold tracking-[0.12em] text-[var(--data-ink-soft)] uppercase",
  bandCount: "text-sm font-light tracking-normal tabular-nums",
  section:
    "mt-10 scroll-mt-[calc(7rem+var(--proto-bar-h))] sm:scroll-mt-[calc(6rem+var(--proto-bar-h))]",
  /** Row of type links fixed under the header on small screens (Types
   * view). Fixed, not sticky: body is a scroll container (globals.css), so
   * sticky does not hold. `typeChipsSpace` keeps the page top clear. */
  typeChipsSpace: "h-12 sm:hidden",
  typeChips:
    "fixed top-[calc(3.5rem+var(--proto-bar-h))] right-0 left-0 z-30 flex gap-1.5 overflow-x-auto border-b border-slate-200 bg-white/95 px-4 py-2 backdrop-blur-sm [mask-image:linear-gradient(to_right,black_85%,transparent)] [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden",
  typeChip:
    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface-warm)] px-3 text-xs font-medium whitespace-nowrap text-[var(--data-ink)]",
  sectionHead: "flex flex-wrap items-baseline gap-x-3 gap-y-1",
  sectionTitle:
    "text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight font-bold tracking-[-0.015em] text-[#1a1a1a]",
  sectionCount:
    "text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight font-light text-[var(--data-ink-soft)] tabular-nums",
  swatch: "inline-block size-3 shrink-0 translate-y-[-0.1em] rounded-[3px]",
  sectionDesc:
    "mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base",
  subTitle:
    "mt-6 mb-2 flex items-baseline gap-2 text-sm font-semibold text-[var(--data-ink)]",
  subCount: "font-light tabular-nums text-[var(--data-ink-soft)]",
  grid: "mt-4 grid grid-cols-[repeat(auto-fill,minmax(14.5rem,1fr))] gap-2",
  gridDense: "grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-1.5",
  card: "group flex min-h-[6.5rem] cursor-pointer flex-col gap-1 rounded-2xl bg-white p-4 text-left shadow-[var(--shadow-card)] ring-1 ring-black/5 transition-[box-shadow,transform] duration-150 hover:-translate-y-px hover:shadow-[var(--shadow-lift)]",
  cardDense:
    "group flex cursor-pointer flex-col gap-0.5 rounded-xl bg-white px-3 py-2.5 text-left ring-1 ring-black/8 transition-[box-shadow] duration-150 hover:shadow-[var(--shadow-card)]",
  cardCode:
    "flex items-center gap-1.5 text-[0.9375rem] leading-tight font-bold tracking-[-0.01em] text-[#1a1a1a]",
  cardName: "line-clamp-3 text-[0.8125rem] leading-snug text-slate-600",
  cardNameDense: "line-clamp-2 text-xs leading-snug text-slate-500",
  cardMeta: "mt-auto flex flex-wrap gap-1 pt-2",
  tag: "inline-flex h-5 items-center rounded-full bg-[var(--surface-warm-strong)] px-2 text-[0.6875rem] font-medium whitespace-nowrap text-[var(--data-ink)]",
  tagCeb:
    "inline-flex h-5 items-center rounded-full bg-[#1a1a1a] px-2 text-[0.6875rem] font-semibold whitespace-nowrap text-white",
  tagNotPdf:
    "inline-flex h-5 items-center rounded-full px-2 text-[0.6875rem] font-medium whitespace-nowrap text-[var(--data-ink-soft)] ring-1 ring-[var(--data-track)] ring-inset",
  /** The "Only entities on the PDF chart" toggle (a pressed button). */
  pdfToggle:
    "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-medium text-slate-700 shadow-[inset_0_0_0_1px_var(--data-track)] transition-colors duration-150 hover:text-black aria-pressed:bg-[#1a1a1a] aria-pressed:text-white",
  pdfToggleBox:
    "inline-flex size-4 items-center justify-center rounded-[4px] text-[0.625rem] leading-none ring-1 ring-current",
  dot: "inline-block size-2 shrink-0 rounded-full",
  /** Segmented filter (PillToggle of the Results look). */
  toggle:
    "inline-flex rounded-full p-[3px] shadow-[inset_0_0_0_1px_var(--data-track)]",
  toggleOption:
    "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap text-slate-600 transition-colors duration-150 hover:text-black aria-checked:bg-[#1a1a1a] aria-checked:text-white",
  toggleCount: "font-light tabular-nums opacity-75",
  /** "Not in this view" strip at the end of a lens. */
  aside:
    "mt-16 rounded-[24px] bg-[var(--surface-warm)] p-5 text-sm leading-relaxed text-slate-700 sm:p-6",
  asideList: "mt-3 grid gap-2 sm:grid-cols-3",
  asideItem:
    "flex flex-col rounded-xl bg-white p-3 ring-1 ring-black/5 transition-shadow hover:shadow-[var(--shadow-card)]",
  asideCount: "text-2xl leading-none font-light tabular-nums text-[#1a1a1a]",
  /** Organs tree. */
  organ: "mt-10 rounded-[24px] bg-white ring-1 ring-black/8",
  organHead:
    "flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-t-[24px] border-t-[6px] px-5 pt-4 pb-3 sm:px-6",
  organBody: "px-5 pb-5 sm:px-6",
  tree: "ms-1.5 border-s border-[var(--data-track)] ps-4",
  treeNode:
    "relative py-1.5 before:absolute before:top-[1.05rem] before:-start-4 before:h-px before:w-3 before:bg-[var(--data-track)]",
  treeSummary:
    "flex w-full cursor-pointer items-baseline gap-1.5 rounded-md text-left text-sm font-semibold text-[var(--data-ink)] hover:text-black",
  treeLeaves: "mt-2 mb-1",
  leaf: "flex w-full cursor-pointer flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-md px-1.5 py-1 text-left text-sm hover:bg-[var(--surface-warm)]",
  leafCode: "shrink-0 font-semibold text-[#1a1a1a]",
  leafName: "min-w-0 flex-1 text-slate-500",
  /** "also under …" and "not on the PDF": own line on small screens. */
  leafMeta: "flex basis-full flex-wrap items-center gap-1.5 sm:basis-auto",
  leafNote: "text-[0.6875rem] text-[var(--data-ink-soft)]",
  externalLink:
    "inline-flex items-center gap-1 px-1.5 py-1 text-sm text-[#00699b] hover:underline",
};

// ─── "Across the sites" block in the entity panel ────────────────────────────

export const acrossSites = {
  wrapper: "rounded-2xl bg-[var(--surface-warm)] p-4",
  intro: "mb-2 text-xs leading-relaxed text-gray-500",
  item: "flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white",
  site: "text-sm font-semibold text-[#00699b]",
  label: "text-xs text-gray-600",
  none: "text-xs leading-relaxed text-gray-500",
};
