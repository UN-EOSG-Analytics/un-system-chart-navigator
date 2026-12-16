import cebData from "../data/ceb-members.json";
import { affiliatedEntities } from "./constants";
import { getAllEntities } from "./entities";
import { siteFeatures } from "./siteVariant";
import { getStaffState } from "./staffMarks";

/**
 * The view chosen in the controls row's segmented control: all entries,
 * "With staff" (generated data `src/data/staff-states.json`)
 * or "CEB members" (generated data `src/data/ceb-members.json`). One URL
 * param, `?show=staff|ceb` (absent = all); the older `?staff=1` and `?ceb=1`
 * still load (`ceb` wins when both are set). Entries outside the view are
 * removed. The views exist only in the extended profile
 * (`config/site-variants.mjs`); the public one has no view control, and any
 * `?show=` loads All.
 */
export type FilterKey = "staff" | "ceb";
/** The chosen view; `null` = all entries. */
export type Show = FilterKey | null;

/** The views this build offers, in the control's order. */
export const FILTER_KEYS: readonly FilterKey[] = siteFeatures.viewControl
  ? ["staff", "ceb"]
  : [];

const isFilterKey = (v: string | null): v is FilterKey =>
  v !== null && (FILTER_KEYS as readonly string[]).includes(v);

/** The view from URL params: `show=`, else the older `ceb=1` / `staff=1`. */
export function readShow(params: URLSearchParams): Show {
  const show = params.get("show");
  if (isFilterKey(show)) return show;
  if (params.get("ceb") === "1" && isFilterKey("ceb")) return "ceb";
  if (params.get("staff") === "1" && isFilterKey("staff")) return "staff";
  return null;
}

/** URL params of the view (none for all entries). */
export function showParams(show: Show): string[] {
  return show ? [`show=${show}`] : [];
}

const cebMembers = cebData.members as Record<string, string>;

/** Whether the entry is itself a member of the CEB (not by way of a parent). */
export const isCebMember = (id: string): boolean => id in cebMembers;

/** The sourced CEB line (same for every member). */
export const cebLine: string = cebData.line;

/** Whether the entry's own data puts it in the view. */
export function matchesOwn(id: string, key: FilterKey): boolean {
  return key === "staff" ? getStaffState(id) === "marked" : isCebMember(id);
}

let partsOf: Map<string, string[]> | null = null;

/**
 * The chips joined after a group chip (`affiliatedEntities`, e.g. IBRD, IDA
 * and IFC after WORLD BANK GROUP), in their declared order, limited to the
 * entries of this version.
 */
export function getParts(id: string): string[] {
  if (!partsOf) {
    const ids = new Set(getAllEntities().map((e) => e.entity));
    partsOf = new Map();
    for (const [child, { parent }] of Object.entries(affiliatedEntities)) {
      if (!ids.has(child) || !ids.has(parent)) continue;
      partsOf.set(parent, [...(partsOf.get(parent) ?? []), child]);
    }
  }
  return partsOf.get(id) ?? [];
}

/**
 * A display rule, not a data state: a group chip that does not itself match
 * is still shown when any of its joined chips is. Returns those parts (empty
 * when the entry matches itself or no part matches).
 */
export function shownThroughParts(id: string, key: FilterKey): string[] {
  if (matchesOwn(id, key)) return [];
  return getParts(id).filter((part) => matchesOwn(part, key));
}

/** Whether the entry is shown in the view `key`. */
export function matchesFilter(id: string, key: FilterKey): boolean {
  return matchesOwn(id, key) || shownThroughParts(id, key).length > 0;
}

/** Whether the entry is shown under the chosen view (all for `null`). */
export function matchesShow(id: string, show: Show): boolean {
  return show === null || matchesFilter(id, show);
}
