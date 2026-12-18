import { Entity, EntityFilters } from "@/types/entity";
import entitiesData from "../../public/un-entities.json";
import pdfEntitiesList from "../data/pdf-entities.json";
import {
  featureFlags,
  governingBodies,
  headingListPages,
  hiddenDisplayCategoryGroups,
  placeholderEntities,
  principalOrganConfigs,
} from "./constants";
import { createEntitySlug, parseEntityAliases } from "./utils";

/**
 * Parses the un_principal_organ field from various formats into a standardized array.
 * Handles Airtable's different representations: actual arrays, JSON strings, or single values.
 *
 * @param value - Raw un_principal_organ value from data source
 * @returns Array of principal organ names, or null if invalid/empty
 *
 * @example
 * parseUnPrincipalOrgan(['Security Council']) // Returns: ['Security Council']
 * parseUnPrincipalOrgan("['General Assembly']") // Returns: ['General Assembly']
 * parseUnPrincipalOrgan('Secretariat') // Returns: ['Secretariat']
 */
function parseUnPrincipalOrgan(value: unknown): string[] | null {
  if (!value) return null;
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    // Handle string representation like "['Security Council']"
    if (value.startsWith("[") && value.endsWith("]")) {
      try {
        // Replace single quotes with double quotes for JSON parsing
        const jsonString = value.replace(/'/g, '"');
        const parsed = JSON.parse(jsonString);
        return Array.isArray(parsed) ? parsed : null;
      } catch {
        return null;
      }
    }
    // Single value
    return [value];
  }
  return null;
}

function shouldHideEntityFromDisplay(entity: Entity): boolean {
  return hiddenDisplayCategoryGroups.some(
    ({ principalOrgan, category }) =>
      entity.category === category &&
      entity.un_principal_organ?.includes(principalOrgan),
  );
}

/** One entry of `src/data/pdf-entities.json`. */
export interface PdfEntityEntry {
  /** Data `entity` id */
  id: string;
  /** The PDF chart item it corresponds to */
  pdfItem: string;
  /** Where the mapping is not one-to-one */
  note?: string;
}

/** Data ids kept when `featureFlags.pdfEntitiesOnly` is on, with their PDF item. */
export const pdfEntityEntries: PdfEntityEntry[] = pdfEntitiesList.entries;
const pdfEntityIds = new Set(pdfEntityEntries.map((entry) => entry.id));

/** Every data row, parsed (unfiltered). Used to look up governing bodies. */
const allDataEntities: Entity[] = (
  entitiesData as Record<string, unknown>[]
).map(
  (entity) =>
    ({
      ...entity,
      un_principal_organ: parseUnPrincipalOrgan(entity.un_principal_organ),
    }) as Entity,
);

/** Whether a data entity is shown as an entry of the chart. */
function isChartEntry(entity: Entity): boolean {
  if (shouldHideEntityFromDisplay(entity)) return false;
  // Governing bodies are shown inside their entity's sidebar instead.
  if (entity.entity in governingBodies) return false;
  if (featureFlags.pdfEntitiesOnly) return pdfEntityIds.has(entity.entity);
  return true;
}

/**
 * Pre-loaded array of all UN System entities.
 * Data is imported from un-entities.json at build time for optimal performance.
 * The un_principal_organ field is parsed on load to ensure consistent array format.
 *
 * @remarks
 * This is loaded once at module initialization (~180KB JSON file).
 * Use this for operations requiring the full dataset.
 */
export const entities: Entity[] = [
  ...allDataEntities.filter(isChartEntry),
  // Hardcoded display-only placeholders — not in Airtable or the dataset.
  // Cast via unknown: only the fields used for rendering are present.
  ...(placeholderEntities as unknown as Entity[]),
];

const placeholderNames = new Set(placeholderEntities.map((p) => p.entity));

/** Whether an entity is a display-only placeholder card (see `constants.ts`). */
export const isPlaceholderEntity = (entity: Entity): boolean =>
  placeholderNames.has(entity.entity);

/** Placeholder config of an entity, or null for data entities. */
export const getPlaceholder = (entity: Entity) =>
  placeholderEntities.find((p) => p.entity === entity.entity) ??
  headingListPages.find((p) => p.entity === entity.entity) ??
  null;

/**
 * The heading list page configured for a heading of an organ section, if
 * that heading opens the sidebar instead of linking out (`headingListPages`).
 */
export const getHeadingListPage = (
  organ: string,
  heading: "organ" | "section" | "category",
  category?: string,
) =>
  headingListPages.find(
    (p) =>
      p.heading === heading &&
      p.un_principal_organ.includes(organ) &&
      (heading !== "category" || p.category === category),
  ) ?? null;

/**
 * Slug of the sidebar an organ's (or section's) title opens: its heading
 * page, or the data entry named by `detailsEntity` (the ICJ). Null if the
 * title opens nothing.
 */
export const getOrganDetailsSlug = (organ: string): string | null => {
  const id = getOrganDetailsId(organ);
  return id ? createEntitySlug(id) : null;
};

/** Id of that sidebar's page or entry (its view state is the tile's). */
export function getOrganDetailsId(organ: string): string | null {
  return (
    getHeadingListPage(organ, "organ")?.entity ??
    principalOrganConfigs[organ]?.detailsEntity ??
    null
  );
}

/**
 * Whether an entity's chip is shown at phone widths. When only PDF entities
 * are shown, every entry is on the PDF; otherwise the data's `is_on_pdf` decides.
 */
export const isShownOnMobile = (entity: Entity): boolean =>
  featureFlags.pdfEntitiesOnly || entity.is_on_pdf === true;

/**
 * Governing bodies of an entity (from `governingBodies` in constants), as
 * data records, in config order. None while `featureFlags.governingBodies`
 * is off: the sidebar and search then show none.
 */
export function getGoverningBodies(entity: Entity): Entity[] {
  if (!featureFlags.governingBodies) return [];
  return getConfiguredGoverningBodies(entity);
}

/** The configured governing bodies of an entity, whatever the flag. */
export function getConfiguredGoverningBodies(entity: Entity): Entity[] {
  return Object.entries(governingBodies)
    .filter(([, governed]) => governed.includes(entity.entity))
    .map(([id]) => allDataEntities.find((e) => e.entity === id))
    .filter((e): e is Entity => e !== undefined);
}

/**
 * Pre-computed map of entity slugs to entity objects for O(1) lookups.
 * Enables fast entity retrieval by URL-safe slug without array iteration.
 *
 * @example
 * entitySlugMap.get('unicef') // Returns the UNICEF entity object
 * entitySlugMap.get('un-women') // Returns the UN-Women entity object
 */
export const entitySlugMap = new Map([
  ...entities.map(
    (entity) => [createEntitySlug(entity.entity), entity] as const,
  ),
  // Headings that open the sidebar have a slug but are not entries (no chip,
  // not in search). Cast via unknown: only the rendered fields are present.
  ...(headingListPages as unknown as Entity[]).map(
    (page) => [createEntitySlug(page.entity), page] as const,
  ),
]);

/**
 * Centralized function for filtering and searching entities.
 * Supports multiple filter criteria and text search across entity names, aliases, and leadership.
 *
 * @param options - Optional configuration object
 * @param options.filters - Key-value pairs for exact field matching
 * @param options.search - Text query to search entity names, long names, leadership, and aliases
 * @param options.group - Legacy group filter (deprecated in favor of filters)
 * @returns Filtered array of entities
 *
 * @example
 * // Search for entities
 * getEntities({ search: 'unicef' })
 *
 * // Apply filters
 * getEntities({ filters: { is_ceb_member: true } })
 *
 * // Combine search and filters
 * getEntities({ search: 'women', filters: { is_ceb_member: true } })
 */
export function getEntities(options?: {
  filters?: EntityFilters;
  search?: string;
  group?: string;
}): Entity[] {
  let filtered = [...entities];

  // Apply general filters
  if (options?.filters) {
    filtered = filtered.filter((entity) => {
      return Object.entries(options.filters!).every(([key, value]) => {
        if (value === undefined || value === null) return true;
        const entityValue = entity[key as keyof Entity];
        return entityValue === value;
      });
    });
  }

  // Apply search
  if (options?.search) {
    const searchTerm = options.search.toLowerCase();
    filtered = filtered.filter((entity) => {
      // Search in entity code and long name
      if (
        entity.entity.toLowerCase().includes(searchTerm) ||
        (entity.entity_long &&
          entity.entity_long.toLowerCase().includes(searchTerm)) ||
        (entity.head_of_entity_name &&
          entity.head_of_entity_name.toLowerCase().includes(searchTerm))
      ) {
        return true;
      }

      // Search in aliases
      const aliases = parseEntityAliases(entity.entity_aliases);
      if (aliases.some((alias) => alias.toLowerCase().includes(searchTerm)))
        return true;

      // Search in the entity's governing bodies (shown in its sidebar)
      return getGoverningBodies(entity).some(
        (body) =>
          body.entity.toLowerCase().includes(searchTerm) ||
          (body.entity_long?.toLowerCase().includes(searchTerm) ?? false),
      );
    });
  }

  return filtered;
}

/**
 * Returns all entities without any filtering.
 * Simple accessor for the full entities array.
 *
 * @returns Complete array of all UN System entities
 */
export const getAllEntities = () => entities;

/**
 * Retrieves a single entity by its URL slug.
 * Uses pre-computed map for O(1) lookup performance.
 *
 * @param slug - URL-safe entity identifier (e.g., "unicef", "un-women")
 * @returns Entity object if found, null otherwise
 *
 * @example
 * getEntityBySlug('unicef') // Returns UNICEF entity
 * getEntityBySlug('invalid') // Returns null
 */
export const getEntityBySlug = (slug: string): Entity | null => {
  let decodedSlug: string;
  try {
    decodedSlug = decodeURIComponent(slug).toLowerCase();
  } catch {
    // Malformed percent-encoding (e.g. "?entity=%E0%A4%A") is just a miss
    return null;
  }
  return entitySlugMap.get(decodedSlug) || null;
};

/**
 * Retrieves entities filtered by a specific group.
 * Legacy function - consider using getEntities with filters instead.
 *
 * @param group - Group identifier to filter by
 * @returns Array of entities in the specified group
 *
 * @deprecated Use getEntities({ filters: { ... } }) for more flexible filtering
 */
export const getEntitiesByGroup = (group: string) => getEntities({ group });

/**
 * Searches entities by text query across names, descriptions, and aliases.
 * Convenience wrapper around getEntities search functionality.
 *
 * @param query - Search text to match against entity data
 * @returns Array of matching entities
 *
 * @example
 * searchEntities('education') // Finds UNESCO, UNICEF, etc.
 * searchEntities('refugee') // Finds UNHCR
 */
export const searchEntities = (query: string) => getEntities({ search: query });

/**
 * Extracts unique values for a specific entity field.
 * Useful for generating filter options and understanding data distribution.
 *
 * @param field - Entity field key to extract values from
 * @returns Sorted array of unique string values (nulls filtered out)
 *
 * @example
 * getUniqueValues('category') // Returns: ['Funds and Programmes', 'Specialized Agencies', ...]
 * getUniqueValues('head_of_entity_level') // Returns: ['ASG', 'SG', 'USG', ...]
 */
export const getUniqueValues = (field: keyof Entity): string[] => {
  const values = entities
    .map((entity) => entity[field])
    .filter(
      (value): value is string =>
        value !== null && value !== undefined && typeof value === "string",
    )
    .filter((value, index, array) => array.indexOf(value) === index)
    .sort();

  return values;
};
