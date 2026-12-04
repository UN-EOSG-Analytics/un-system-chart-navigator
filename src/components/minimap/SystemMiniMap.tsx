"use client";

import { cn } from "@/lib/utils";
import type { MiniMapData, MiniMapGroup } from "./data";
import { miniMapStyles as s } from "./styles";

type Props = {
  data: MiniMapData;
  /** The URL of a block (a link), or … */
  hrefFor?: (group: MiniMapGroup) => string;
  /** … a click handler (a button). Neither: a static figure. */
  onSelect?: (group: MiniMapGroup) => void;
  selectedId?: string;
  /** Smaller numbers and padding, for a home page teaser. */
  compact?: boolean;
  /** Light dots for rows that are not CEB members (default true). */
  markCeb?: boolean;
  /** Accessible name of the whole figure. */
  label?: string;
  /** Captions of the band rows (by="type"); no caption without it. */
  bandLabels?: Record<string, string>;
  className?: string;
};

/**
 * A compact map of the UN System chart: one block per type (or principal
 * organ), its width growing with the number of entities, one dot per entity.
 * Copy-ready: see README.md in this folder.
 */
export function SystemMiniMap({
  data,
  hrefFor,
  onSelect,
  selectedId,
  compact = false,
  markCeb = true,
  label = `UN System chart: ${data.total} entities by ${data.by}`,
  bandLabels,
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
              const body = (
                <>
                  <span
                    className={cn(s.count, compact && s.countCompact)}
                    data-src-kind="data"
                    data-src-from={`un-entities.json: count of rows (${data.by})`}
                  >
                    {group.count}
                  </span>
                  <span className={s.label}>{group.label}</span>
                  <span aria-hidden className={s.dots}>
                    {group.dots.map((dot) => (
                      <span
                        key={dot.code}
                        title={dot.code}
                        className={cn(s.dot, markCeb && !dot.ceb && s.dotLight)}
                        style={{ background: group.color }}
                      />
                    ))}
                  </span>
                </>
              );
              const common = {
                className: cn(s.block, compact && s.blockCompact),
                style: { flexGrow: group.count, color: group.color },
                "aria-label": `${group.label}: ${group.count}`,
                "aria-current":
                  selectedId === group.id ? ("true" as const) : undefined,
              };
              return (
                <li key={group.id} className="contents">
                  {hrefFor ? (
                    <a href={hrefFor(group)} {...common}>
                      {body}
                    </a>
                  ) : onSelect ? (
                    <button
                      type="button"
                      onClick={() => onSelect(group)}
                      {...common}
                    >
                      {body}
                    </button>
                  ) : (
                    <div {...common}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {markCeb && (
        <p className={s.legend}>
          <span className="inline-flex items-center gap-1.5">
            <span className={cn(s.dot, "bg-[#3b3936]")} aria-hidden /> One dot
            per entity; dark = member of the Chief Executives Board (CEB)
          </span>
        </p>
      )}
    </div>
  );
}
