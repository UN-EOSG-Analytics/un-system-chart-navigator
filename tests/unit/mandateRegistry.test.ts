import { describe, expect, it } from "vitest";
import mandateData from "../../src/data/mandate-registry.json";
import pdfEntities from "../../src/data/pdf-entities.json";
import { getMandateRegistryUrl } from "../../src/lib/mandateRegistry";

describe("UN Mandate Registry links (src/lib/mandateRegistry.ts)", () => {
  it("links an entry to the registry filtered to its code", () => {
    expect(getMandateRegistryUrl("DESA")).toBe(
      "https://mandates.un.org/secretariat?entity=DESA",
    );
    // Codes with spaces are encoded; codes that differ from our ids are used
    expect(getMandateRegistryUrl("UN-Women")).toBe(
      "https://mandates.un.org/secretariat?entity=UN%20Women",
    );
  });

  it("gives no link where the registry lists no documents", () => {
    expect(getMandateRegistryUrl("UNICEF")).toBeNull();
    expect(getMandateRegistryUrl("not-an-entry")).toBeNull();
  });

  it("maps only entries of this version", () => {
    const ids = new Set(pdfEntities.entries.map((e) => e.id));
    for (const id of Object.keys(mandateData.entries)) {
      expect(ids.has(id), id).toBe(true);
    }
  });
});
