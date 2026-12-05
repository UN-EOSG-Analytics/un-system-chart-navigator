"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import type { MiniMapData, MiniMapDot, MiniMapGroup } from "./data";
import { miniMapStyles as s } from "./styles";

type Props = {
  data: MiniMapData;
  /** The URL of a block (its title is a link), or … */
  hrefFor?: (group: MiniMapGroup) => string;
  /** … a click handler (a button). Neither: a static figure. */
  onSelect?: (group: MiniMapGroup) => void;
  /** Makes each dot a button (with the entity name) that calls this. */
  onDotSelect?: (dot: MiniMapDot) => void;
  selectedId?: string;
  /** Smaller numbers and padding, for a home page teaser. */
  compact?: boolean;
  /** A ring around the dots of CEB members (default true). */
  markCeb?: boolean;
  /** Accessible name of the whole figure. */
  label?: string;
  /** Captions of the band rows (by="type"); no caption without it. */
  bandLabels?: Record<string, string>;
  /** Extra line(s) under the legend. */
  legendExtra?: ReactNode;
  className?: string;
};

const dotTitle = (dot: MiniMapDot) =>
  `${dot.code}${dot.name && dot.name !== dot.code ? `: ${dot.name}` : ""}${dot.ceb ? " (CEB member)" : ""}`;

/**
 * A compact map of the UN System chart: one block per type (or principal
 * organ), all blocks of equal width, one dot per entity.
 * Copy-ready: see README.md in this folder.
 */
export function SystemMiniMap({
  data,
  hrefFor,
  onSelect,
  onDotSelect,
  selectedId,
  compact = false,
  markCeb = true,
  label = `UN System chart: ${data.total} entities by ${data.by}`,
  bandLabels,
  legendExtra,
  className,
}: Props) {
  // Groups with a `band` show in one row per band (organizations first).
  const rows: { band?: string; groups: MiniMapGroup[] }[] = [];
  for (const group of data.groups) {
    const last = rows[rows.length - 1];
    if (last && last.band === group.band) last.groups.push(group);
    else rows.push({ band: group.band, groups: [group] });
  }
  return (
    <div className={cn(s.wrapper, className)}>
      {rows.map(({ band, groups }) => (
        <div key={band ?? "all"} className={s.row}>
          {band && (
            <p className={s.rowLabel}>
              {bandLabels?.[band] ?? band}{" "}
              <span className={s.rowCount}>
                {groups.reduce((sum, group) => sum + group.count, 0)}
              </span>
            </p>
          )}
          <ul
            aria-label={
              band ? `${label}: ${bandLabels?.[band] ?? band}` : label
            }
            className={s.root}
          >
            {groups.map((group) => {
              const head = (
                <>
                  <span
                    className={cn(s.count, compact && s.countCompact)}
                    data-src-kind="data"
                    data-src-from={`un-entities.json: count of rows (${data.by})`}
                  >
                    {group.count}
                  </span>
                  <span className={s.label}>{group.label}</span>
                </>
              );
              const headProps = {
                "aria-label": `${group.label}: ${group.count}`,
                "aria-current":
                  selectedId === group.id ? ("true" as const) : undefined,
              };
              const dots = (
                <span
                  className={s.dots}
                  aria-hidden={onDotSelect ? undefined : true}
                >
                  {group.dots.map((dot) => {
                    const dotClass = cn(s.dot, markCeb && dot.ceb && s.dotCeb);
                    return onDotSelect ? (
                      <button
                        key={dot.code}
                        type="button"
                        // The same entities are in the lists below the
                        // map; keep the 169 dots out of the Tab order.
                        tabIndex={-1}
                        title={dotTitle(dot)}
                        aria-label={dotTitle(dot)}
                        onClick={() => onDotSelect(dot)}
                        className={cn(dotClass, s.dotButton)}
                        style={{ background: group.color, color: group.color }}
                      />
                    ) : (
                      <span
                        key={dot.code}
                        title={dotTitle(dot)}
                        className={dotClass}
                        style={{ background: group.color }}
                      />
                    );
                  })}
                </span>
              );
              const blockClass = cn(s.block, compact && s.blockCompact);
              return (
                <li
                  key={group.id}
                  className={blockClass}
                  style={{ color: group.color }}
                  aria-current={headProps["aria-current"]}
                >
                  {hrefFor ? (
                    <a href={hrefFor(group)} className={s.head} {...headProps}>
                      {head}
                    </a>
                  ) : onSelect ? (
                    <button
                      type="button"
                      onClick={() => onSelect(group)}
                      className={s.head}
                      {...headProps}
                    >
                      {head}
                    </button>
                  ) : (
                    <div className={s.head} {...headProps}>
                      {head}
                    </div>
                  )}
                  {dots}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className={s.legend}>
        <span className="inline-flex items-center gap-1.5">
          <span className={cn(s.dot, "bg-[#8a857d]")} aria-hidden /> One dot per
          entity
          {onDotSelect ? " (select a dot to open the entity)" : ""}
        </span>
        {markCeb && (
          <span className="inline-flex items-center gap-1.5">
            <span className={cn(s.dot, s.dotCeb, "bg-[#8a857d]")} aria-hidden />
            Ring: member of the Chief Executives Board (CEB)
          </span>
        )}
        {legendExtra}
      </div>
    </div>
  );
}
