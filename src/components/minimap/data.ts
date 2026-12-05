/**
 * Data of the system chart mini-map. No imports: copy this folder into
 * another site (Open UN reads the same Airtable fields from its
 * `entities.json`; filter `on_display === "True"` there first).
 *
 * The classification uses ONLY the two official fields of the chart,
 * `un_principal_organ` and `category`. It never adds or drops an entity:
 * every input row lands in exactly one type (see `classify`).
 */

/** The fields the mini-map needs; a subset of the chart's `Entity`. */
export type MiniMapEntityInput = {
  /** Short code, the key (for example "UNDP", "UN-Women"). */
  entity: string;
  entity_long?: string | null;
  category: string | null;
  /** A string, a list (dual-organ rows) or null, as in the Airtable export. */
  un_principal_organ: string | string[] | null;
  is_ceb_member?: boolean | null;
};

export type SystemTypeId =
  | "funds-programmes"
  | "research-training"
  | "other-entities"
  | "specialized-agencies"
  | "related-organizations"
  | "secretariat"
  | "peace-operations"
  | "organ-bodies";

/** Two bands: the organizations, and the Secretariat with the organs. */
export type SystemBand = "organizations" | "secretariat-organs";

export type SystemType = {
  id: SystemTypeId;
  band: SystemBand;
  /** Name as in the chart data (category or principal organ value). */
  label: string;
  /** One line on what the type is. */
  description: string;
  /** Data colour of the type (Results colours where Results has the type). */
  color: string;
  /** How the type is derived from the data, for the Sources overlay. */
  rule: string;
};

/** The order follows the A/80/318 annex, organizations first. */
export const SYSTEM_TYPES: readonly SystemType[] = [
  {
    id: "funds-programmes",
    band: "organizations",
    label: "Funds and Programmes",
    description:
      "Set up by the General Assembly, with their own governing boards and mostly voluntary funding.",
    color: "#1f7a4c",
    rule: 'category = "Funds and Programmes"',
  },
  {
    id: "research-training",
    band: "organizations",
    label: "Research and Training",
    description:
      "Institutes and a university that do research and training for the UN System.",
    color: "#b03a5b",
    rule: 'category = "Research and Training"',
  },
  {
    id: "other-entities",
    band: "organizations",
    label: "Other Entities",
    description:
      "Organizations of the General Assembly that are not funds or programmes.",
    color: "#4b6475",
    rule: 'category = "Other Entities"',
  },
  {
    id: "specialized-agencies",
    band: "organizations",
    label: "Specialized Agencies",
    description:
      "Autonomous organizations linked to the UN by agreements under Articles 57 and 63 of the Charter, coordinated through ECOSOC.",
    color: "#8a3b8f",
    rule: 'un_principal_organ = "Specialized Agencies"',
  },
  {
    id: "related-organizations",
    band: "organizations",
    label: "Related Organizations",
    description:
      "Organizations with other cooperation agreements with the UN. For example, the IAEA reports to the General Assembly and the Security Council.",
    color: "#a86400",
    rule: 'un_principal_organ = "Related Organizations"',
  },
  {
    id: "secretariat",
    band: "secretariat-organs",
    label: "Secretariat",
    description:
      "Departments and offices of the Secretariat, and the special advisers, representatives and envoys.",
    color: "#0a6fb0",
    rule: 'un_principal_organ = "Secretariat"',
  },
  {
    id: "peace-operations",
    band: "secretariat-organs",
    label: "Peace operations and political missions",
    description:
      "Peacekeeping operations and special political missions of the Security Council.",
    color: "#b4532a",
    rule: 'category = "Peacekeeping Operations" or "Special Political Missions and Other Political Presences"',
  },
  {
    id: "organ-bodies",
    band: "secretariat-organs",
    label: "Bodies of the principal organs",
    description:
      "Committees, commissions, councils, boards and mechanisms of the General Assembly, the Security Council and ECOSOC. The International Court of Justice is itself a principal organ; it is in this group because it has no other type.",
    color: "#5b5852",
    rule: "every other row (no organization, Secretariat or field mission)",
  },
] as const;

export const SYSTEM_BANDS: Record<SystemBand, { label: string }> = {
  organizations: { label: "Organizations" },
  "secretariat-organs": { label: "Secretariat and organs" },
};

const ORGANIZATION_CATEGORIES: Record<string, SystemTypeId> = {
  "Funds and Programmes": "funds-programmes",
  "Research and Training": "research-training",
  "Other Entities": "other-entities",
};
const FIELD_CATEGORIES = new Set([
  "Peacekeeping Operations",
  "Special Political Missions and Other Political Presences",
]);

/** `un_principal_organ` as a list (the export mixes strings and lists). */
export function organsOf(
  entity: Pick<MiniMapEntityInput, "un_principal_organ">,
) {
  const value = entity.un_principal_organ;
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

/** The one type of a chart row. */
export function classify(entity: MiniMapEntityInput): SystemTypeId {
  const organs = organsOf(entity);
  if (organs.includes("Specialized Agencies")) return "specialized-agencies";
  if (organs.includes("Related Organizations")) return "related-organizations";
  const byCategory = ORGANIZATION_CATEGORIES[entity.category ?? ""];
  if (byCategory) return byCategory;
  if (organs.includes("Secretariat")) return "secretariat";
  if (FIELD_CATEGORIES.has(entity.category ?? "")) return "peace-operations";
  return "organ-bodies";
}

export const isOrganization = (entity: MiniMapEntityInput) =>
  SYSTEM_TYPES.find((type) => type.id === classify(entity))!.band ===
  "organizations";

/** The principal organs in Charter order, with the chart's colours. */
export const PRINCIPAL_ORGANS = [
  { id: "General Assembly", short: "GA", color: "#72bf44" },
  { id: "Security Council", short: "SC", color: "#f58220" },
  { id: "Economic and Social Council", short: "ECOSOC", color: "#4aace1" },
  { id: "Trusteeship Council", short: "TC", color: "#c08a32" },
  { id: "International Court of Justice", short: "ICJ", color: "#b17fb8" },
  { id: "Secretariat", short: "Secretariat", color: "#d7aa17" },
] as const;

// ---------------------------------------------------------------- mini-map

export type MiniMapDot = {
  /** Chart code (`entity`). */
  code: string;
  name: string;
  ceb: boolean;
};

export type MiniMapGroup = {
  id: string;
  label: string;
  color: string;
  band?: SystemBand;
  count: number;
  /** One dot per entity, in the input order. `dots.length === count`. */
  dots: MiniMapDot[];
};

/**
 * The data shape of the mini-map. `total` equals the number of input rows
 * and the sum of `groups[].count`; `buildMiniMap` throws if it does not.
 */
export type MiniMapData = {
  by: "type" | "organ";
  total: number;
  groups: MiniMapGroup[];
};

const dot = (entity: MiniMapEntityInput): MiniMapDot => ({
  code: entity.entity,
  name: entity.entity_long || entity.entity,
  ceb: entity.is_ceb_member === true,
});

/**
 * Groups the rows by type (default) or by principal organ. By organ, a
 * dual-organ row counts under its first organ; the specialized agencies and
 * the related organizations keep their own groups (the chart stores them as
 * values of `un_principal_organ`).
 */
export function buildMiniMap(
  entities: readonly MiniMapEntityInput[],
  by: "type" | "organ" = "type",
): MiniMapData {
  const groups: MiniMapGroup[] =
    by === "type"
      ? SYSTEM_TYPES.map((type) => ({
          id: type.id,
          label: type.label,
          color: type.color,
          band: type.band,
          count: 0,
          dots: [],
        }))
      : [
          ...PRINCIPAL_ORGANS.map((organ) => ({
            id: organ.id,
            label: organ.id,
            color: organ.color,
            count: 0,
            dots: [] as MiniMapDot[],
          })),
          {
            id: "Specialized Agencies",
            label: "Specialized Agencies",
            color: "#8a3b8f",
            count: 0,
            dots: [],
          },
          {
            id: "Related Organizations",
            label: "Related Organizations",
            color: "#a86400",
            count: 0,
            dots: [],
          },
        ];
  const byId = new Map(groups.map((group) => [group.id, group]));
  for (const entity of entities) {
    const key = by === "type" ? classify(entity) : organsOf(entity)[0];
    const group = key ? byId.get(key) : undefined;
    if (!group)
      throw new Error(
        `Mini-map: no ${by} group for "${entity.entity}" (${String(key)})`,
      );
    group.dots.push(dot(entity));
    group.count += 1;
  }
  const total = groups.reduce((sum, group) => sum + group.count, 0);
  if (total !== entities.length)
    throw new Error(`Mini-map: ${total} placed, ${entities.length} given`);
  return { by, total, groups: groups.filter((group) => group.count > 0) };
}
