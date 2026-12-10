import { describe, expect, it } from "vitest";
import rawData from "../../public/un-entities.json";
import pdfList from "@/data/pdf-entities.json";
import {
  externalListDisclaimer,
  featureFlags,
  governingBodies,
  placeholderEntities,
} from "@/lib/constants";
import {
  getAllEntities,
  getEntityBySlug,
  getGoverningBodies,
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
    for (const ordinal of ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"])
      expect(getEntityBySlug(`${ordinal.toLowerCase()}-committee`)).not.toBeNull();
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

  it("name the other organ beside each chip", () => {
    expect(getJointOrganCaption(pbc(), "General Assembly")).toBe(
      "Also under the Security Council",
    );
    expect(getJointOrganCaption(pbc(), "Security Council")).toBe(
      "Also under the General Assembly",
    );
    expect(getJointOrganCaption(getEntityBySlug("hlpf")!, "General Assembly")).toBe(
      "Also under the Economic and Social Council",
    );
    expect(
      getJointOrganCaption(getEntityBySlug("unicef")!, "General Assembly"),
    ).toBeNull();
  });
});
