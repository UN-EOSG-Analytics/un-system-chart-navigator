import { describe, expect, it } from "vitest";
import raw from "../../public/un-entities.json";
import {
  buildMiniMap,
  classify,
  SYSTEM_TYPES,
} from "@/components/minimap/data";
import { hiddenDisplayCategoryGroups } from "@/lib/constants";
import { chartEntities, organizations, typeCounts } from "@/lib/lenses";
import { cebCode, sisterLinks } from "@/lib/sisterSites";

// The official list as the current chart shows it: every row of the data
// file except the groups that constants.ts hides on purpose.
const hidden = (
  raw as { category: string | null; un_principal_organ: unknown }[]
).filter((row) =>
  hiddenDisplayCategoryGroups.some(
    (group) =>
      row.category === group.category &&
      JSON.stringify(row.un_principal_organ ?? "").includes(
        group.principalOrgan,
      ),
  ),
).length;

describe("lenses keep the official list", () => {
  it("uses every chart row and no placeholder", () => {
    expect(chartEntities.length).toBe(raw.length - hidden);
    const codes = new Set(chartEntities.map((e) => e.entity));
    for (const row of raw) {
      if (!hidden) expect(codes.has(row.entity)).toBe(true);
    }
  });

  it("puts every row in exactly one type; the counts add up", () => {
    const sum = Object.values(typeCounts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(chartEntities.length);
    for (const type of SYSTEM_TYPES)
      expect(typeCounts[type.id]).toBeGreaterThan(0);
  });

  it("builds a mini-map whose groups add up to the input", () => {
    for (const by of ["type", "organ"] as const) {
      const map = buildMiniMap(chartEntities, by);
      expect(map.total).toBe(chartEntities.length);
      expect(map.groups.reduce((a, g) => a + g.dots.length, 0)).toBe(map.total);
    }
  });

  it("classifies from the official fields only", () => {
    const get = (code: string) => chartEntities.find((e) => e.entity === code)!;
    expect(classify(get("UNDP"))).toBe("funds-programmes");
    expect(classify(get("WHO"))).toBe("specialized-agencies");
    expect(classify(get("IAEA"))).toBe("related-organizations");
    expect(classify(get("UNU"))).toBe("research-training");
    expect(classify(get("UNHCR"))).toBe("other-entities");
    expect(classify(get("DESA"))).toBe("secretariat");
    expect(classify(get("UNIFIL"))).toBe("peace-operations");
    expect(classify(get("CSW"))).toBe("organ-bodies");
    expect(classify(get("ICJ"))).toBe("organ-bodies");
    expect(
      organizations.every(
        (e) => !e.un_principal_organ?.includes("Secretariat"),
      ),
    ).toBe(true);
  });
});

describe("Across the sites", () => {
  it("maps the one known alias", () => {
    expect(cebCode("UN-Women")).toBe("UN Women");
    expect(cebCode("UNDP")).toBe("UNDP");
  });

  it("links only where the code is published", () => {
    expect(sisterLinks("UNDP").map((l) => l.site)).toEqual([
      "open",
      "results",
      "mandates",
    ]);
    expect(sisterLinks("UN-Women")[0].href).toContain("#entity=UN%20Women");
    expect(sisterLinks("DESA")).toEqual([]);
    expect(sisterLinks("WORLD BANK GROUP")).toEqual([]);
  });
});
