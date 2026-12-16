import mandateData from "../data/mandate-registry.json";

const codes: Record<string, string> = mandateData.entries;

/**
 * The UN Mandate Registry page filtered to the documents that cite an entry,
 * or null when the registry lists none for it (generated data
 * `src/data/mandate-registry.json`, `scripts/generate-mandate-links.js`).
 */
export function getMandateRegistryUrl(entityId: string): string | null {
  const code = codes[entityId];
  return code
    ? `https://mandates.un.org/secretariat?entity=${encodeURIComponent(code)}`
    : null;
}
