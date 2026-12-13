/** Tailwind class strings of the mini-map (kept here so the folder can be
 * copied as one piece; in the system chart, site styles live in
 * src/lib/styles.ts). Colours come from the data (`group.color`). */
export const miniMapStyles = {
  /** Equal columns: the block width does not follow the count. */
  root: "grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-1.5",
  wrapper: "flex flex-col gap-4",
  row: "flex flex-col gap-1.5",
  rowLabel:
    "px-1 text-[0.6875rem] font-semibold tracking-[0.12em] text-[#8a857d] uppercase",
  rowCount: "ms-1 font-light tracking-normal tabular-nums",
  /** One block (a list item); its colour is set inline (`currentColor`). */
  block:
    "relative flex flex-col gap-2 rounded-xl bg-[#f7f5f1] p-3 text-left transition-[background-color,box-shadow] duration-150 hover:bg-[#f3efe8] aria-[current=true]:bg-white aria-[current=true]:shadow-[inset_0_0_0_2px_currentColor]",
  blockCompact: "p-2 gap-1.5",
  /** The count and label: the link or button of the block. */
  head: "flex flex-col gap-2 rounded-md text-left hover:underline hover:decoration-1 hover:underline-offset-2",
  count:
    "text-[2rem] leading-[0.95] font-light tracking-[-0.02em] tabular-nums text-[#1a1a1a]",
  countCompact: "text-xl",
  label: "text-xs leading-tight font-semibold text-[#3b3936]",
  dots: "flex flex-wrap gap-[4px]",
  dot: "block size-[7px] rounded-[2px]",
  /** CEB members: a dark ring around the dot. */
  dotCeb: "ring-[1.5px] ring-[#1a1a1a] ring-offset-1 ring-offset-[#f7f5f1]",
  dotButton:
    "cursor-pointer p-0 transition-transform duration-100 hover:scale-150",
  legend:
    "mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b665e]",
} as const;
