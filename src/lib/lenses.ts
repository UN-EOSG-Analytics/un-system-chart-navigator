/**
 * Data for the prototype lenses (`?view=types|organizations|organs`).
 *
 * All lenses use the same rows as the current chart (`getAllEntities()`),
 * without the display-only placeholder cards. The type of a row comes from
 * the official fields only (see components/minimap/data.ts `classify`).
 */
import {
  classify,
  isOrganization,
  organsOf,
  SYSTEM_TYPES,
  type SystemTypeId,
} from "@/components/minimap/data";
import { placeholderEntities } from "@/lib/constants";
import { getAllEntities } from "@/lib/entities";
import { naturalCompareEntities } from "@/lib/utils";
import type { Entity } from "@/types/entity";

const placeholderNames = new Set(placeholderEntities.map((p) => p.entity));

const byCode = (a: Entity, b: Entity) =>
  naturalCompareEntities(a.entity, b.entity);

/** The real chart rows (the official list), sorted by code. */
export const chartEntities: Entity[] = getAllEntities()
  .filter((entity) => !placeholderNames.has(entity.entity))
  .sort(byCode);

/** The display-only link cards of the current chart, by principal organ. */
export const chartLinkCards = placeholderEntities;

export function entitiesOfType(id: SystemTypeId) {
  return chartEntities.filter((entity) => classify(entity) === id);
}

export const organizations = chartEntities.filter(isOrganization);

export const typeCounts = Object.fromEntries(
  SYSTEM_TYPES.map((type) => [type.id, entitiesOfType(type.id).length]),
) as Record<SystemTypeId, number>;

/** Rows grouped by a key, in first-seen order of the given key list. */
export function groupBy<T>(
  rows: T[],
  key: (row: T) => string,
  order: readonly string[] = [],
) {
  const groups = new Map<string, T[]>();
  for (const k of order) groups.set(k, []);
  for (const row of rows) {
    const k = key(row);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(row);
  }
  return [...groups].filter(([, list]) => list.length > 0);
}

/** Rows under a principal organ (dual-organ rows appear under each). */
export function entitiesUnderOrgan(organ: string) {
  return chartEntities.filter((entity) => organsOf(entity).includes(organ));
}

export { classify, isOrganization, organsOf };
