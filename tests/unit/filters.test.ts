import { describe, expect, it } from "vitest";
import cebData from "@/data/ceb-members.json";
import pdfList from "@/data/pdf-entities.json";
import { filterConfigs, filterStatus } from "@/lib/constants";
import { getAllEntities } from "@/lib/entities";
import {
  filterParams,
  isCebMember,
  matchesFilters,
  readFilters,
} from "@/lib/filters";

const ids = () => getAllEntities().map((e) => e.entity);

describe("CEB members (src/data/ceb-members.json)", () => {
  it("names its source and generator", () => {
    expect(cebData.source.url).toBe("https://unsceb.org/board-members/");
    expect(cebData.source.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(cebData._about).toMatch(/generate-ceb-members\.js/);
    expect(cebData.line).toMatch(
      /^Member of the UN System Chief Executives Board for Coordination \(unsceb\.org\/board-members, as at \d{1,2} \w+ \d{4}\)\.$/,
    );
  });

  it("marks 30 entries, each an entry of this version", () => {
    const members = Object.keys(cebData.members);
    expect(members).toHaveLength(30);
    const all = new Set([
      ...pdfList.entries.map((e) => e.id),
      ...pdfList.placeholders.map((p) => p.id),
    ]);
    for (const id of members) expect(all.has(id), id).toBe(true);
  });

  it("does not pass membership down or to invited bodies", () => {
    for (const id of [
      "WORLD BANK GROUP",
      "IOM",
      "WTO",
      "IAEA",
      "UN-Women",
      "UNRWA",
      "UNOPS",
    ])
      expect(isCebMember(id), id).toBe(true);
    for (const id of [
      "IBRD",
      "IDA",
      "IFC",
      "UNAIDS PCB",
      "ITC",
      "DESA",
      "EOSG",
      "OHCHR",
      "UNU",
      "ECA",
      "ICJ",
    ])
      expect(isCebMember(id), id).toBe(false);
  });
});

describe("filters", () => {
  it("read and write ?staff=1 and ?ceb=1", () => {
    expect(readFilters(new URLSearchParams("staff=1&ceb=1"))).toEqual({
      staff: true,
      ceb: true,
    });
    expect(readFilters(new URLSearchParams("staff=0"))).toEqual({
      staff: false,
      ceb: false,
    });
    expect(filterParams({ staff: true, ceb: true })).toEqual([
      "staff=1",
      "ceb=1",
    ]);
  });

  it("keep only matching entries; both checked, entries matching both", () => {
    const count = (staff: boolean, ceb: boolean) =>
      ids().filter((id) => matchesFilters(id, { staff, ceb })).length;
    expect(count(false, false)).toBe(132);
    expect(count(true, false)).toBe(97);
    expect(count(false, true)).toBe(30);
    expect(count(true, true)).toBe(29);
    // list cards match neither filter
    for (const p of pdfList.placeholders.filter((p) =>
      /list card/i.test(p.note ?? ""),
    ))
      expect(matchesFilters(p.id, { staff: true, ceb: false })).toBe(false);
  });

  it("label the controls and the status", () => {
    expect(filterConfigs.staff.label).toBe("Staff or expenses reported");
    expect(filterConfigs.ceb.label).toBe("CEB members");
    expect(filterStatus(97, 132)).toBe(
      "Showing 97 of 132 entries. Each entry’s panel gives the source.",
    );
  });
});
