"use client";

import { createContext, useContext, useId } from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import {
  cebSecretariatLine,
  filterConfigs,
  filterNotes,
  filterStatus,
  showControl,
  shownThroughCebLine,
} from "@/lib/constants";
import {
  cebLine,
  FILTER_KEYS,
  type FilterKey,
  isCebMember,
  matchesFilter,
  type Show,
  shownThroughParts,
} from "@/lib/filters";
import { entityModal, filterControls } from "@/lib/styles";

/**
 * The view being previewed: a segment that is not selected, under the
 * pointer or with keyboard focus. Chips outside it dim; nothing is removed.
 */
export const FilterPreviewContext = createContext<FilterKey | null>(null);

/** Whether the chip of an entry is dimmed by the current preview. */
export function useDimmed(): (id: string) => boolean {
  const preview = useContext(FilterPreviewContext);
  return (id) => preview !== null && !matchesFilter(id, preview);
}

const ALL = "all";

/**
 * The view control in the controls row: one segmented control with radio
 * semantics (Radix RadioGroup: arrow keys move and select, Tab enters at the
 * selected segment), named by `showControl.label`.
 */
export function ShowControl({
  show,
  onShowChange,
  onPreview,
}: {
  show: Show;
  onShowChange: (show: Show) => void;
  onPreview: (key: FilterKey | null) => void;
}) {
  const options: { value: string; label: string; key: FilterKey | null }[] = [
    { value: ALL, label: showControl.all, key: null },
    ...FILTER_KEYS.map((key) => ({
      value: key,
      label: filterConfigs[key].label,
      key,
    })),
  ];
  const descId = useId();
  return (
    <RadioGroup.Root
      value={show ?? ALL}
      onValueChange={(v) => onShowChange(v === ALL ? null : (v as FilterKey))}
      orientation="horizontal"
      loop
      aria-label={showControl.label}
      className={filterControls.segments}
      data-show-control=""
    >
      {options.map((o) => (
        <RadioGroup.Item
          key={o.value}
          value={o.value}
          className={filterControls.segment}
          data-filter={o.value}
          onMouseEnter={() => onPreview(o.key)}
          onMouseLeave={() => onPreview(null)}
          onFocus={() => onPreview(o.key)}
          onBlur={() => onPreview(null)}
          aria-describedby={o.key ? `${descId}-${o.key}` : undefined}
        >
          {o.label}
        </RadioGroup.Item>
      ))}
      {/* Descriptions sit outside the radios, so they stay out of the names */}
      {FILTER_KEYS.map((key) => (
        <span key={key} id={`${descId}-${key}`} className="sr-only">
          {filterConfigs[key].description}
        </span>
      ))}
    </RadioGroup.Root>
  );
}

/** Live status under the controls row while a view is selected. */
export function FilterStatus({
  show,
  shown,
  total,
}: {
  show: Show;
  shown: number;
  total: number;
}) {
  const note = show ? filterNotes[show] : undefined;
  return (
    <>
      <p
        role="status"
        className={show ? filterControls.status : "sr-only"}
        data-filter-status=""
      >
        {show ? filterStatus(show, shown, total) : ""}
      </p>
      {note && (
        <p className={filterControls.note} data-filter-note={show}>
          {note}
        </p>
      )}
    </>
  );
}

/**
 * The entry's CEB membership line, in its sidebar, while "CEB members" is
 * selected. The "With staff" view puts nothing in the sidebar: its data only
 * decides which chips are shown.
 */
export function FilterLines({
  id,
  show,
  heading,
}: {
  id: string;
  show: Show;
  heading: (text: string) => React.ReactNode;
}) {
  if (show !== "ceb") return null;
  const parts = shownThroughParts(id, show);
  const lines =
    parts.length > 0
      ? [shownThroughCebLine(parts)]
      : isCebMember(id)
        ? id === "Secretariat"
          ? [cebLine, cebSecretariatLine]
          : [cebLine]
        : [];
  if (lines.length === 0) return null;
  return (
    <div data-filter-lines={show}>
      {heading(filterConfigs.ceb.heading)}
      <div className={entityModal.filterLines}>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}
