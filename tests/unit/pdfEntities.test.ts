import { describe, expect, it } from "vitest";
import rawData from "../../public/un-entities.json";
import pdfList from "@/data/pdf-entities.json";
import {
  affiliatedEntities,
  externalListDisclaimer,
  headingListPages,
  principalOrganConfigs,
  featureFlags,
  governingBodies,
  placeholderEntities,
} from "@/lib/constants";
import {
  getAllEntities,
  getEntityBySlug,
  getGoverningBodies,
  getHeadingListPage,
  isPlaceholderEntity,
  searchEntities,
} from "@/lib/entities";
import { resolveEntityAlias } from "@/lib/entityAliases";
import {
  createEntitySlug,
  getChartPlacement,
  getJointOrganCaption,
} from "@/lib/utils";

const dataIds = new Set(
  (rawData as { entity: string }[]).map((entity) => entity.entity),
);
const listIds = pdfList.entries.map((entry) => entry.id);
const dataEntries = () =>
  getAllEntities().filter((entity) => !isPlaceholderEntity(entity));

describe("PDF entity list (src/data/pdf-entities.json)", () => {
  it("is switched on", () => {
    expect(featureFlags.pdfEntitiesOnly).toBe(true);
  });

  it("names only data ids that exist, once each, with their PDF item", () => {
    expect(new Set(listIds).size).toBe(listIds.length);
    for (const entry of pdfList.entries) {
      expect(dataIds.has(entry.id), entry.id).toBe(true);
      expect(entry.pdfItem.length, entry.id).toBeGreaterThan(0);
    }
  });

  it("is exactly the set of data entries on the chart", () => {
    expect(
      dataEntries()
        .map((entity) => entity.entity)
        .sort(),
    ).toEqual([...listIds].sort());
  });

  it("keeps the six Main Committees and the peacekeeping operations", () => {
    for (const ordinal of [
      "First",
      "Second",
      "Third",
      "Fourth",
      "Fifth",
      "Sixth",
    ])
      expect(
        getEntityBySlug(`${ordinal.toLowerCase()}-committee`),
      ).not.toBeNull();
    const pko = dataEntries().filter(
      (entity) => entity.category === "Peacekeeping Operations",
    );
    expect(pko.length).toBeGreaterThan(0);
    expect(pko.map((e) => e.entity)).toContain("UNMISS");
  });

  it("drops bodies that are not on the PDF, special political missions included", () => {
    for (const slug of ["unossc", "iiim", "acabq", "unama", "unsmil", "cescr"])
      expect(getEntityBySlug(slug), slug).toBeNull();
    expect(
      getAllEntities().some(
        (entity) =>
          entity.category ===
          "Special Political Missions and Other Political Presences",
      ),
    ).toBe(false);
  });
});

describe("PDF items without a data record", () => {
  it("are listed in pdf-entities.json and match placeholderEntities", () => {
    expect(pdfList.placeholders.map((p) => p.id).sort()).toEqual(
      placeholderEntities.map((p) => p.entity).sort(),
    );
  });

  it("IBRD, IDA and IFC stand under WORLD BANK GROUP, as printed", () => {
    for (const [id, name] of [
      ["IBRD", "International Bank for Reconstruction and Development"],
      ["IDA", "International Development Association"],
      ["IFC", "International Finance Corporation"],
    ]) {
      const entity = getEntityBySlug(id.toLowerCase())!;
      expect(entity.entity_long).toBe(name);
      expect(affiliatedEntities[id]?.parent).toBe("WORLD BANK GROUP");
      expect(getChartPlacement(entity)).toEqual([
        ["Specialized Agencies", "WORLD BANK GROUP"],
      ]);
    }
    expect(searchEntities("finance corporation").map((e) => e.entity)).toEqual([
      "IFC",
    ]);
  });
});

describe("governing bodies live in their entity's sidebar", () => {
  it("are not entries of the chart", () => {
    for (const body of Object.keys(governingBodies))
      expect(getEntityBySlug(createEntitySlug(body)), body).toBeNull();
  });

  it("are listed on every governed entity, from config", () => {
    for (const [body, governed] of Object.entries(governingBodies))
      for (const id of governed) {
        const entity = getAllEntities().find((e) => e.entity === id);
        expect(entity, id).toBeDefined();
        expect(getGoverningBodies(entity!).map((b) => b.entity)).toContain(
          body,
        );
      }
  });

  it("resolve their old slug to the governed entity", () => {
    expect(resolveEntityAlias("unicef-eb")).toBe("unicef");
    expect(resolveEntityAlias("undp-unfpa-unops-eb")).toBe("undp");
    expect(resolveEntityAlias("unea")).toBe("unep");
    expect(getEntityBySlug(resolveEntityAlias("tdb"))?.entity).toBe("UNCTAD");
  });

  it("are found by search, returning the governed entity", () => {
    const hits = searchEntities("executive board").map((e) => e.entity);
    expect(hits).toEqual(expect.arrayContaining(["UNICEF", "WFP", "UNDP"]));
    expect(hits).not.toContain("UNICEF EB");
  });
});

describe("placeholder cards open the sidebar", () => {
  it("each has its own slug, outbound links and a PDF item", () => {
    for (const placeholder of placeholderEntities) {
      const entity = getEntityBySlug(createEntitySlug(placeholder.entity));
      expect(entity?.entity, placeholder.entity).toBe(placeholder.entity);
      expect(placeholder.links.length).toBeGreaterThan(0);
      for (const link of placeholder.links)
        expect(link.url).toMatch(/^https:\/\//);
      expect(placeholder.pdfItem.length).toBeGreaterThan(0);
    }
  });

  it("states where it stands on the chart", () => {
    const ga = getEntityBySlug("ga-standing-committees-and-ad-hoc-bodies")!;
    expect(getChartPlacement(ga)).toEqual([
      [
        "General Assembly",
        "Subsidiary organs",
        "Intergovernmental and Expert Bodies",
        "Standing Committees and other bodies",
      ],
    ]);
    const spm = getEntityBySlug("special-political-missions")!;
    expect(getChartPlacement(spm)[0]).toContain(
      "Peacekeeping operations and special political missions",
    );
  });

  it("has a disclaimer that does not claim legal status", () => {
    expect(externalListDisclaimer).toMatch(
      /does not necessarily express the legal status/,
    );
  });
});

describe("bodies under two principal organs (PBC, HLPF)", () => {
  const pbc = () => getEntityBySlug("pbc")!;

  it("PBC is one entity with one slug under both organs", () => {
    expect(pbc().un_principal_organ).toEqual(
      expect.arrayContaining(["General Assembly", "Security Council"]),
    );
  });

  it("carry the same caption in every placement, naming both organs", () => {
    const caption =
      "One body, shown under both the General Assembly and the Security Council";
    expect(getJointOrganCaption(pbc(), "General Assembly")).toBe(caption);
    expect(getJointOrganCaption(pbc(), "Security Council")).toBe(caption);
    const hlpf = getEntityBySlug("hlpf")!;
    const hlpfCaption =
      "One body, shown under both the General Assembly and the Economic and Social Council";
    expect(getJointOrganCaption(hlpf, "General Assembly")).toBe(hlpfCaption);
    expect(getJointOrganCaption(hlpf, "Economic and Social Council")).toBe(
      hlpfCaption,
    );
    expect(
      getJointOrganCaption(getEntityBySlug("unicef")!, "General Assembly"),
    ).toBeNull();
    expect(getJointOrganCaption(pbc(), "Secretariat")).toBeNull();
  });

  it("present no placement as the primary one", () => {
    for (const caption of [
      getJointOrganCaption(pbc(), "General Assembly"),
      getJointOrganCaption(getEntityBySlug("hlpf")!, "General Assembly"),
    ])
      expect(caption).not.toMatch(/also|other|primary|main|home/i);
  });
});

describe("headings that link to lists of bodies open the sidebar", () => {
  it("each has a slug, a list link and the chart place, but is no entry", () => {
    const entries = new Set(getAllEntities().map((e) => e.entity));
    for (const page of headingListPages) {
      expect(getEntityBySlug(createEntitySlug(page.entity))?.entity).toBe(
        page.entity,
      );
      expect(entries.has(page.entity)).toBe(false);
      expect(page.kind).toBe("list");
      expect(page.links[0].url).toMatch(/^https:\/\//);
    }
    expect(searchEntities("subsidiary organs")).toEqual([]);
  });

  it("covers the box headings, International Tribunals and Specialized Agencies", () => {
    for (const organ of [
      "General Assembly",
      "Security Council",
      "Economic and Social Council",
      "Secretariat",
    ]) {
      expect(getHeadingListPage(organ, "section"), organ).not.toBeNull();
      // No direct link left on a heading that opens the sidebar
      expect(principalOrganConfigs[organ].sectionHeadingLink).toBeUndefined();
    }
    expect(
      getHeadingListPage(
        "Security Council",
        "category",
        "International Tribunals",
      ),
    ).not.toBeNull();
    expect(getHeadingListPage("Specialized Agencies", "organ")).not.toBeNull();
    expect(
      principalOrganConfigs["Specialized Agencies"].labelLink,
    ).toBeUndefined();
    expect(getChartPlacement(getEntityBySlug("ga-subsidiary-organs")!)).toEqual(
      [["General Assembly", "Subsidiary organs"]],
    );
  });

  it("organ titles linking to the organ's own site stay direct links", () => {
    for (const organ of [
      "General Assembly",
      "Security Council",
      "Economic and Social Council",
      "Secretariat",
      "International Court of Justice",
      "Trusteeship Council",
    ]) {
      expect(principalOrganConfigs[organ].labelLink, organ).toMatch(/^https:/);
      expect(getHeadingListPage(organ, "organ"), organ).toBeNull();
    }
  });
});
