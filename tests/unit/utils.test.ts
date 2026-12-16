import { describe, expect, it } from "vitest";
import {
  createEntitySlug,
  getLinkHost,
  naturalCompareEntities,
  ordinalSortKey,
  normalizePrincipalOrgan,
  parseEntityAliases,
} from "@/lib/utils";

describe("parseEntityAliases", () => {
  it("parses the legacy Airtable list-literal form", () => {
    expect(parseEntityAliases("['RCS','UNDCO']")).toEqual(["RCS", "UNDCO"]);
  });

  it("parses a bare value (current cell_format='string' output)", () => {
    // Regression test for the dead-alias bug: the pipeline emits "RCS", not "['RCS']".
    expect(parseEntityAliases("RCS")).toEqual(["RCS"]);
  });

  it("parses a comma-delimited multi-select", () => {
    expect(parseEntityAliases("RCS, UNDCO")).toEqual(["RCS", "UNDCO"]);
  });

  it("returns [] for absent or blank values", () => {
    expect(parseEntityAliases(null)).toEqual([]);
    expect(parseEntityAliases(undefined)).toEqual([]);
    expect(parseEntityAliases("")).toEqual([]);
    // Truthy, so it survives the guard: JSON.parse throws, the split yields
    // [""], and filter(Boolean) drops it. Pinning intent, not the accident.
    expect(parseEntityAliases("   ")).toEqual([]);
  });

  it("does not invent an alias from a JSON literal", () => {
    // "null" parses successfully to a non-array; without the early return in
    // the try block, the text fallback would yield a bogus ["null"].
    expect(parseEntityAliases("null")).toEqual([]);
    expect(parseEntityAliases("[]")).toEqual([]);
  });
});

describe("createEntitySlug", () => {
  it.each([
    ["UNICEF", "unicef"],
    ["UN-Women", "un-women"],
    ["World Bank Group", "world-bank-group"],
    ["UN_Habitat", "un-habitat"],
    ["  UNRWA  ", "unrwa"],
  ])("%s -> %s", (input, expected) => {
    expect(createEntitySlug(input)).toBe(expected);
  });
});

describe("normalizePrincipalOrgan", () => {
  it("wraps scalars, passes arrays through, nulls out empties", () => {
    expect(normalizePrincipalOrgan("Secretariat")).toEqual(["Secretariat"]);
    expect(
      normalizePrincipalOrgan(["General Assembly", "Security Council"]),
    ).toEqual(["General Assembly", "Security Council"]);
    expect(normalizePrincipalOrgan([])).toBeNull();
    expect(normalizePrincipalOrgan(null)).toBeNull();
  });
});

describe("naturalCompareEntities", () => {
  it("ignores punctuation when ordering", () => {
    // Compares "unwomen" / "unrwa" / "unicef" — hyphen stripped before localeCompare.
    expect(
      ["UN-Women", "UNRWA", "UNICEF"].sort(naturalCompareEntities),
    ).toEqual(["UNICEF", "UNRWA", "UN-Women"]);
  });
});

describe("ordinalSortKey", () => {
  it("sorts the Main Committees as 1 to 6, before names with letters", () => {
    const names = [
      "Fifth Committee",
      "First Committee",
      "HLPF",
      "Sixth Committee",
      "Fourth Committee",
      "Third Committee",
      "Second Committee",
      "ITC",
    ];
    expect(
      [...names].sort((a, b) =>
        naturalCompareEntities(ordinalSortKey(a), ordinalSortKey(b)),
      ),
    ).toEqual([
      "First Committee",
      "Second Committee",
      "Third Committee",
      "Fourth Committee",
      "Fifth Committee",
      "Sixth Committee",
      "HLPF",
      "ITC",
    ]);
    expect(ordinalSortKey("Standing committees and ad hoc bodies")).toBe(
      "Standing committees and ad hoc bodies",
    );
  });
});

describe("getLinkHost", () => {
  it("shows the host without a leading www.", () => {
    expect(getLinkHost("https://www.unicef.org/press-releases")).toBe(
      "unicef.org",
    );
    expect(getLinkHost("https://www2.example.org/")).toBe("example.org");
  });

  it("keeps other subdomains", () => {
    expect(getLinkHost("https://mandates.un.org/secretariat?entity=DESA")).toBe(
      "mandates.un.org",
    );
  });
});
