"use client";

import { createContext, useContext, useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { filterConfigs, filterStatus } from "@/lib/constants";
import {
  cebLine,
  type FilterKey,
  type Filters,
  isCebMember,
  matchesFilter,
} from "@/lib/filters";
import { getStaffMark } from "@/lib/staffMarks";
import { cn } from "@/lib/utils";
import { entityModal, filterControls } from "@/lib/styles";

/**
 * The filter being previewed: an unchecked filter under the pointer or with
 * keyboard focus. Its unmatched chips dim; nothing is removed.
 */
export const FilterPreviewContext = createContext<FilterKey | null>(null);

/** Whether the chip of an entry is dimmed by the current preview. */
export function useDimmed(): (id: string) => boolean {
  const preview = useContext(FilterPreviewContext);
  return (id) => preview !== null && !matchesFilter(id, preview);
}

/**
 * One filter in the controls row: a real checkbox (Radix; Space toggles)
 * inside a label styled as the row's buttons, so the whole control is
 * clickable.
 */
export function FilterCheckbox({
  filterKey,
  checked,
  onCheckedChange,
  onPreview,
}: {
  filterKey: FilterKey;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onPreview: (key: FilterKey | null) => void;
}) {
  const id = useId();
  const start = () => onPreview(filterKey);
  const end = () => onPreview(null);
  return (
    <label
      htmlFor={id}
      className={cn(
        filterControls.iconButton,
        filterControls.filter,
        checked
          ? filterControls.iconButtonActive
          : filterControls.iconButtonInactive,
      )}
      onMouseEnter={start}
      onMouseLeave={end}
      data-filter={filterKey}
    >
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v === true)}
        onFocus={start}
        onBlur={end}
        className={filterControls.checkbox}
      />
      <span className="whitespace-nowrap">
        {filterConfigs[filterKey].label}
      </span>
    </label>
  );
}

/** Live status under the controls row while a filter is checked. */
export function FilterStatus({
  active,
  shown,
  total,
}: {
  active: boolean;
  shown: number;
  total: number;
}) {
  return (
    <p
      role="status"
      className={active ? filterControls.status : "sr-only"}
      data-filter-status=""
    >
      {active ? filterStatus(shown, total) : ""}
    </p>
  );
}

/** The entry's sourced lines for the checked filters, in its sidebar. */
export function FilterLines({
  id,
  filters,
  heading,
}: {
  id: string;
  filters: Filters;
  heading: (text: string) => React.ReactNode;
}) {
  const blocks: { key: FilterKey; lines: string[] }[] = [];
  if (filters.staff)
    blocks.push({ key: "staff", lines: getStaffMark(id).lines });
  if (filters.ceb && isCebMember(id))
    blocks.push({ key: "ceb", lines: [cebLine] });
  return (
    <>
      {blocks
        .filter((b) => b.lines.length > 0)
        .map((b) => (
          <div key={b.key} data-filter-lines={b.key}>
            {heading(filterConfigs[b.key].heading)}
            <div className={entityModal.staffLines}>
              {b.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        ))}
    </>
  );
}
