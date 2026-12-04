/** Tailwind class strings of the mini-map (kept here so the folder can be
 * copied as one piece; in the system chart, site styles live in
 * src/lib/styles.ts). Colours come from the data (`group.color`). */
export const miniMapStyles = {
  root: "flex flex-wrap gap-1.5",
  wrapper: "flex flex-col gap-4",
  row: "flex flex-col gap-1.5",
  rowLabel:
    "px-1 text-[0.6875rem] font-semibold tracking-[0.12em] text-[#8a857d] uppercase",
  rowCount: "ms-1 font-light tracking-normal tabular-nums",
  /** One block; `flex-grow` is set inline to the count. */
  block:
    "group relative flex min-w-[8.5rem] flex-col gap-2 rounded-xl bg-[#f7f5f1] p-3 text-left transition-[background-color,box-shadow] duration-150 hover:bg-[#f3efe8] hover:shadow-[0_1px_2px_rgb(0_0_0/0.05),0_4px_16px_-6px_rgb(0_0_0/0.1)] aria-[current=true]:bg-white aria-[current=true]:shadow-[inset_0_0_0_2px_currentColor]",
  blockCompact: "min-w-[6.5rem] p-2 gap-1.5",
  count:
    "text-[2rem] leading-[0.95] font-light tracking-[-0.02em] tabular-nums text-[#1a1a1a]",
  countCompact: "text-xl",
  label: "text-xs leading-tight font-semibold text-[#3b3936]",
  dots: "flex flex-wrap gap-[3px]",
  dot: "block size-[7px] rounded-[2px]",
  /** CEB members: a filled dot; the others a lighter dot. */
  dotLight: "opacity-45",
  legend:
    "mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6b665e]",
} as const;
