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
  getConfiguredGoverningBodies,
  getGoverningBodies,
  getHeadingListPage,
  getOrganDetailsSlug,
  getPlaceholder,
  isPlaceholderEntity,
  searchEntities,
} from "@/lib/entities";
import { resolveEntityAlias } from "@/lib/entityAliases";
import * as constants from "@/lib/constants";
import {
  createEntitySlug,
  getChartFootnotes,
  getHiddenHeadingFootnotes,
  getSidebarNotes,
  getChartPlacement,
  getJointBodyOrgans,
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
        expect(
          getConfiguredGoverningBodies(entity!).map((b) => b.entity),
        ).toContain(body);
      }
  });

  it("resolve their old slug to the governed entity", () => {
    expect(resolveEntityAlias("unicef-eb")).toBe("unicef");
    expect(resolveEntityAlias("undp-unfpa-unops-eb")).toBe("undp");
    expect(resolveEntityAlias("unea")).toBe("unep");
    expect(getEntityBySlug(resolveEntityAlias("tdb"))?.entity).toBe("UNCTAD");
  });

  it("are hidden while the flag is off: not in sidebars, not in search", () => {
    expect(constants.featureFlags.governingBodies).toBe(false);
    const unicef = getAllEntities().find((e) => e.entity === "UNICEF")!;
    expect(getGoverningBodies(unicef)).toEqual([]);
    const hits = searchEntities("executive board").map((e) => e.entity);
    expect(hits).not.toContain("UNICEF");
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
      ],
    ]);
    const spm = getEntityBySlug("special-political-missions")!;
    expect(getChartPlacement(spm)[0]).toContain(
      "Peacekeeping operations and special political missions",
    );
  });

  it("has a disclaimer in the wording from review feedback, naming the organ", () => {
    expect(externalListDisclaimer("General Assembly")).toBe(
      "The link leads to a separate United Nations webpage which is intended to provide information on the functional organization of the General Assembly and is for information purposes only. The relevant rules of the Organization should be consulted in order to establish the legal status, functions and reporting lines of each entity shown on the relevant United Nations webpage. The information on the relevant United Nations webpage may not be complete or up to date.",
    );
    expect(externalListDisclaimer("Security Council")).toContain(
      "functional organization of the Security Council and",
    );
    expect(externalListDisclaimer("Specialized Agencies")).toContain(
      "functional organization of the United Nations system and",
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

  it("is shown once, in a box of its own between its two organs", () => {
    const hlpf = getEntityBySlug("hlpf")!;
    expect(getJointBodyOrgans(pbc())).toEqual([
      "General Assembly",
      "Security Council",
    ]);
    expect(getJointBodyOrgans(hlpf)).toEqual([
      "General Assembly",
      "Economic and Social Council",
    ]);
    expect(getJointBodyOrgans(getEntityBySlug("unicef")!)).toBeNull();
    expect(Object.keys(constants)).not.toContain("jointOrganCaption");
  });
});

describe("headings that link to lists of bodies open the sidebar", () => {
  it("each has a slug, a link and the chart place, but is no entry", () => {
    const entries = new Set(getAllEntities().map((e) => e.entity));
    for (const page of headingListPages) {
      expect(getEntityBySlug(createEntitySlug(page.entity))?.entity).toBe(
        page.entity,
      );
      expect(entries.has(page.entity)).toBe(false);
      // a list of bodies, or an organ's or group's own page (with its
      // "On the chart" line); only Related Organizations has no UN page
      if (page.kind === "body") expect(page.fact, page.entity).toBeTruthy();
      else expect(page.kind).toBe("list");
      if (page.entity !== "Related Organizations")
        expect(page.links[0].url).toMatch(/^https:\/\//);
    }
    expect(searchEntities("subsidiary organs")).toEqual([]);
  });

  it("covers the box headings and Specialized Agencies", () => {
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
    // "International Tribunals" is not printed on the PDF: no heading, no page
    expect(
      getHeadingListPage(
        "Security Council",
        "category",
        "International Tribunals",
      ),
    ).toBeNull();
    expect(getHeadingListPage("Specialized Agencies", "organ")).not.toBeNull();
    expect(getChartPlacement(getEntityBySlug("ga-subsidiary-organs")!)).toEqual(
      [["General Assembly", "Subsidiary organs"]],
    );
  });

  it("every organ title opens a sidebar: its own page, or the ICJ's entry", () => {
    for (const organ of [
      "General Assembly",
      "Security Council",
      "Economic and Social Council",
      "Secretariat",
      "Trusteeship Council",
    ]) {
      const page = getHeadingListPage(organ, "organ");
      expect(page?.kind, organ).toBe("body");
      expect(page?.links[0].url, organ).toMatch(/^https:/);
      expect(getEntityBySlug(getOrganDetailsSlug(organ)!), organ).toBe(page);
    }
    expect(getOrganDetailsSlug("International Court of Justice")).toBe("icj");
    expect(getEntityBySlug("icj")?.entity_long).toBe(
      "International Court of Justice",
    );
    expect(getOrganDetailsSlug("Related Organizations")).toBe(
      "related-organizations",
    );
  });
});

describe("the Chart's notes in the sidebar", () => {
  const notes = (slug: string) => {
    const entity = getEntityBySlug(slug)!;
    return getChartFootnotes(getPlaceholder(entity) ?? entity);
  };
  it("lists an entry's own marks and those of the headings above it", () => {
    expect(notes("unhcr")).toEqual([1]);
    expect(notes("hlpf")).toEqual([9]);
    expect(notes("eclac")).toEqual([6]);
    expect(notes("who")).toEqual([1, 3]);
    expect(notes("ctbto")).toEqual([3]);
    expect(notes("unicef")).toEqual([1]);
  });
  it("shows a data note that restates a Chart note once, as that note", () => {
    const who = getEntityBySlug("who")!;
    expect(getSidebarNotes(who)).toEqual({ chart: [1, 3], own: [] });
    // every data note either restates a Chart note or is the entry's own
    const own = getAllEntities().flatMap((e) => getSidebarNotes(e).own);
    for (const line of own) {
      expect(line, line).not.toMatch(
        /Chief Executives Board|separate and independent|part of the United Nations Secretariat/,
      );
    }
  });
  it("lists the marks of an organ, group or box heading on its page", () => {
    expect(notes("trusteeship-council")).toEqual([4]);
    expect(notes("related-organizations")).toEqual([3]);
    expect(notes("specialized-agencies-list")).toEqual([1, 3]);
    expect(notes("secretariat-departments-and-offices")).toEqual([]);
    expect(notes("ecosoc-other-bodies")).toEqual([8]);
    expect(notes("ga")).toEqual([]);
  });
  it("puts a hidden category heading's marks on its chips (collapsed preview)", () => {
    expect(
      getHiddenHeadingFootnotes(
        "UNDP",
        "General Assembly",
        "Funds and Programmes",
        "SUBSIDIARY ORGANS",
      ),
    ).toEqual([1]);
    expect(
      getHiddenHeadingFootnotes(
        "ECA",
        "Economic and Social Council",
        "Regional Commissions",
        "COMMISSIONS AND OTHER SUBSIDIARY ORGANS",
      ),
    ).toEqual([6]);
    expect(
      getHiddenHeadingFootnotes(
        "DESA",
        "Secretariat",
        "Departments and Offices",
        "DEPARTMENTS AND OFFICES",
      ),
    ).toEqual([]);
    expect(
      getHiddenHeadingFootnotes("UNDP", "General Assembly", null, null),
    ).toEqual([]);
    // note 1 (CEB member) only on members: not UNCDF under "Funds and Programmes¹"
    expect(
      getHiddenHeadingFootnotes(
        "UNCDF",
        "General Assembly",
        "Funds and Programmes",
        "SUBSIDIARY ORGANS",
      ),
    ).toEqual([]);
    for (const id of ["uncdf", "unv"]) expect(notes(id), id).toEqual([]);
    for (const id of ["ibrd", "ida", "ifc"]) expect(notes(id), id).toEqual([3]);
  });
  it("opens ECOSOC's Other Bodies from its heading; the old card slug resolves there", () => {
    expect(resolveEntityAlias("other")).toBe("ecosoc-other-bodies");
    expect(getEntityBySlug("other")).toBeNull();
    expect(getEntityBySlug("ecosoc-other-bodies")?.entity_long).toBe(
      "Other bodies",
    );
  });
});

describe("the six principal organs", () => {
  it("are marked, in the Chart's order, before the sections outside them", () => {
    const keys = Object.keys(principalOrganConfigs).sort(
      (a, b) => principalOrganConfigs[a].order - principalOrganConfigs[b].order,
    );
    expect(keys.filter((k) => principalOrganConfigs[k].principalOrgan)).toEqual(
      [
        "General Assembly",
        "Security Council",
        "Economic and Social Council",
        "Secretariat",
        "International Court of Justice",
        "Trusteeship Council",
      ],
    );
    expect(keys.slice(6)).toEqual([
      "Specialized Agencies",
      "Related Organizations",
    ]);
  });
});

describe("headings follow the PDF", () => {
  it("hides the category and subcategory headings the PDF does not print", () => {
    expect([...constants.unprintedCategoryHeadings].sort()).toEqual([
      "Economic and Social Council|Other Subsidiary Bodies",
      "General Assembly|Other Subsidiary Bodies",
      "Security Council|Committees",
      "Security Council|International Tribunals",
      "Security Council|Other Subsidiary Bodies",
    ]);
    expect([...constants.unprintedSubcategoryHeadings].sort()).toEqual([
      "Assemblies and Councils",
      "Commissions",
      "Standing Committees and other bodies",
    ]);
  });

  it("keeps the added groupings as small headings", () => {
    expect([...constants.addedGroupHeadings]).toEqual([
      "Security Council|Peacekeeping Operations",
    ]);
    expect(
      getChartPlacement(getEntityBySlug("first-committee")!)[0].slice(-1),
    ).toEqual(["Main Committees"]);
  });

  it("names ECOSOC's Other Bodies as the PDF does", () => {
    expect(
      constants.categoryDisplayNames[
        "Economic and Social Council|Other Bodies and Committees"
      ],
    ).toBe("Other Bodies");
  });

  it("leaves unprinted headings out of the sidebar's chart place", () => {
    expect(getChartPlacement(getEntityBySlug("hrc")!)).toEqual([
      [
        "General Assembly",
        "Subsidiary organs",
        "Intergovernmental and Expert Bodies",
      ],
    ]);
    expect(getChartPlacement(getEntityBySlug("msc")!)).toEqual([
      ["Security Council", "Subsidiary organs"],
    ]);
  });
});

describe("footer", () => {
  it("has a short methodological paragraph of its own", () => {
    const { before, linkText, after, href } = constants.methodologyNote;
    expect(before + linkText + after).toBe(
      "This webpage is based on the UN System Chart published by the Department of Global Communications and may be updated from time to time.",
    );
    expect(href).toBe("https://www.un.org/delegate/page/un-system-chart");
  });
});
