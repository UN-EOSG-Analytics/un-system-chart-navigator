import cebData from "../data/ceb-members.json";
import { getStaffMark } from "./staffMarks";

/**
 * The two filters of the controls row: "Staff or expenses reported"
 * (`?staff=1`, generated data `src/data/staff-marks.json`) and "CEB members"
 * (`?ceb=1`, generated data `src/data/ceb-members.json`). Checked, an entry
 * that does not match is removed; both checked, an entry must match both.
 */
export type FilterKey = "staff" | "ceb";
export type Filters = Record<FilterKey, boolean>;

export const FILTER_KEYS: readonly FilterKey[] = ["staff", "ceb"];
export const NO_FILTERS: Filters = { staff: false, ceb: false };

/** Filters from URL params (`staff=1`, `ceb=1`). */
export function readFilters(params: URLSearchParams): Filters {
  return {
    staff: params.get("staff") === "1",
    ceb: params.get("ceb") === "1",
  };
}

/** URL params of the checked filters, in a fixed order. */
export function filterParams(filters: Filters): string[] {
  return FILTER_KEYS.filter((k) => filters[k]).map((k) => `${k}=1`);
}

export const anyFilter = (filters: Filters): boolean =>
  FILTER_KEYS.some((k) => filters[k]);

const cebMembers = cebData.members as Record<string, string>;

/** Whether the entry is itself a member of the CEB (not by way of a parent). */
export const isCebMember = (id: string): boolean => id in cebMembers;

/** The sourced CEB line (same for every member). */
export const cebLine: string = cebData.line;

export function matchesFilter(id: string, key: FilterKey): boolean {
  return key === "staff"
    ? getStaffMark(id).state === "marked"
    : isCebMember(id);
}

/** An entry is kept when it matches every checked filter. */
export function matchesFilters(id: string, filters: Filters): boolean {
  return FILTER_KEYS.every((k) => !filters[k] || matchesFilter(id, k));
}
