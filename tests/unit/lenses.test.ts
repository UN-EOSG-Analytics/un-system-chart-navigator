import { describe, expect, it } from "vitest";
import raw from "../../public/un-entities.json";
import {
  buildMiniMap,
  classify,
  SYSTEM_TYPES,
} from "@/components/minimap/data";
import { hiddenDisplayCategoryGroups } from "@/lib/constants";
import { chartEntities, organizations, typeCounts } from "@/lib/lenses";
import { noLinkSentence, siteCode, sisterLinks } from "@/lib/sisterSites";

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

describe("review round 8 fixes", () => {
  it("counts CEB members on all rows, not only organizations", () => {
    const ceb = chartEntities.filter((e) => e.is_ceb_member);
    expect(ceb.length).toBe(
      raw.filter((r) => (r as { is_ceb_member: boolean }).is_ceb_member).length,
    );
    expect(ceb.some((e) => e.entity === "UNODC")).toBe(true);
    expect(classify(ceb.find((e) => e.entity === "UNODC")!)).toBe(
      "secretariat",
    );
  });

  it("gives each type its own description", () => {
    const texts = SYSTEM_TYPES.map((t) => t.description);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps the PDF filter a subset that still adds up", () => {
    const onPdf = chartEntities.filter((e) => e.is_on_pdf === true);
    const map = buildMiniMap(onPdf, "type");
    expect(map.total).toBe(onPdf.length);
    expect(onPdf.length).toBeLessThan(chartEntities.length);
  });
});

describe("Across the sites", () => {
  const get = (code: string) => chartEntities.find((e) => e.entity === code)!;

  it("maps the aliases per site", () => {
    expect(siteCode("UN-Women", "open")).toBe("UN Women");
    expect(siteCode("WORLD BANK GROUP", "mandates")).toBe("World Bank");
    expect(siteCode("UNAIDS PCB", "results")).toBe("UNAIDS");
    expect(siteCode("UNDP", "open")).toBe("UNDP");
  });

  it("links only where the code is published", () => {
    expect(sisterLinks(get("UNDP")).map((l) => l.site)).toEqual([
      "open",
      "results",
      "mandates",
    ]);
    expect(sisterLinks(get("UN-Women"))[0].href).toContain(
      "#entity=UN%20Women",
    );
    expect(sisterLinks(get("WORLD BANK GROUP")).map((l) => l.site)).toEqual([
      "mandates",
    ]);
    expect(sisterLinks(get("UNAIDS PCB")).map((l) => l.site)).toEqual([
      "open",
      "results",
      "mandates",
    ]);
  });

  it("labels the Mandates link as the directory", () => {
    const mandates = sisterLinks(get("UNDP")).find(
      (l) => l.site === "mandates",
    )!;
    expect(mandates.siteName).toBe("Mandate Registry: UN System directory");
  });

  it("gives rollup links with honest labels", () => {
    const desa = sisterLinks(get("DESA"));
    expect(desa).toHaveLength(1);
    expect(desa[0]).toMatchObject({ site: "open", rollup: true });
    expect(desa[0].label).toBe("Part of the UN Secretariat total on Open UN");
    const unmiss = sisterLinks(get("UNMISS"));
    expect(unmiss[0].label).toBe("Part of Peacekeeping Operations on Open UN");
    // UNODC has its own code: no rollup.
    expect(sisterLinks(get("UNODC"))[0].rollup).toBe(false);
  });

  it("has a fallback sentence by type", () => {
    expect(sisterLinks(get("CSW"))).toEqual([]);
    expect(noLinkSentence(get("CSW"))).toContain("not intergovernmental");
  });
});
