import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import pdfEntities from "../../src/data/pdf-entities.json";
import toolLinkData from "../../src/data/tool-links.json";
import { getOpenUnUrl, getResultsUrl, getToolLinks } from "@/lib/toolLinks";

const require = createRequire(import.meta.url);
const { toolLinks } = require("../../scripts/tool-link-urls.js") as {
  toolLinks: (id: string) => Record<string, string | null>;
};

describe("tool links", () => {
  it("links an organization to its OpenUN system page", () => {
    expect(getOpenUnUrl("UNICEF")).toBe(
      "https://open.un-two-zero.org/system/organizations/#entity=UNICEF",
    );
    expect(getOpenUnUrl("UN-Women")).toBe(
      "https://open.un-two-zero.org/system/organizations/#entity=UN%20Women",
    );
  });

  it("links a Secretariat entity to its OpenUN Secretariat page", () => {
    expect(getOpenUnUrl("DPPA")).toBe(
      "https://open.un-two-zero.org/secretariat/#secretariat-entity=DPPA",
    );
  });

  it("links a Secretariat office to its results panel", () => {
    expect(getResultsUrl("DESA")).toBe(
      "https://results.un-two-zero.org/secretariat/results/?office=9:desa",
    );
  });

  it("gives no link where the site has no page", () => {
    expect(getOpenUnUrl("First Committee")).toBeNull();
    expect(getResultsUrl("UNICEF")).toBeNull();
  });

  it("only maps entries that exist", () => {
    const ids = new Set([...pdfEntities.entries.map((e) => e.id), "IRMCT"]);
    for (const id of [
      ...Object.keys(toolLinkData.openun),
      ...Object.keys(toolLinkData.results),
    ])
      expect(ids.has(id), id).toBe(true);
  });

  it("downloads carry the same URLs as the sidebar", () => {
    for (const { id } of pdfEntities.entries) {
      const sidebar = getToolLinks(id);
      expect(toolLinks(id), id).toEqual({
        mandate_registry_link: sidebar.mandates,
        openun_link: sidebar.openun,
        results_link: sidebar.results,
      });
    }
  });
});
