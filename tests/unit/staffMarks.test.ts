import { describe, expect, it } from "vitest";
import pdfList from "@/data/pdf-entities.json";
import staffData from "@/data/staff-marks.json";
import { headingListPages } from "@/lib/constants";
import { getAllEntities } from "@/lib/entities";
import staffStates from "@/data/staff-states.json";
import { getStaffMarkIds, getStaffState } from "@/lib/staffMarks";

// The full sourced records: internal checking only, never imported by src/
const full = staffData.entries as Record<
  string,
  { state: string; lines: string[] }
>;
const getStaffMark = (id: string) =>
  full[id] ?? { state: "neither", lines: [] };

const states = () => {
  const counts = { marked: 0, not: 0, neither: 0 };
  for (const id of getStaffMarkIds()) counts[getStaffState(id)]++;
  return counts;
};

describe("staff or expenses reported (src/data/staff-marks.json)", () => {
  it("has a record for every entry and placeholder of this version, and the Secretariat's tile", () => {
    const ids = [
      ...pdfList.entries.map((e) => e.id),
      ...pdfList.placeholders.map((p) => p.id),
      "Secretariat",
    ];
    expect(getStaffMarkIds().sort()).toEqual([...ids].sort());
    for (const entity of getAllEntities())
      expect(getStaffMarkIds()).toContain(entity.entity);
  });

  it("counts: 98 marked (97 entries and the Secretariat), 29 not, 6 neither", () => {
    expect(states()).toEqual({ marked: 98, not: 29, neither: 6 });
  });

  it("gives every marked or unmarked entry a sourced line, and none to neither", () => {
    for (const id of getStaffMarkIds()) {
      const { state, lines } = getStaffMark(id);
      if (state === "neither") expect(lines).toEqual([]);
      else expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        expect(line).toMatch(/[.”]$/);
        expect(line.replace("“Reporting Entity”", "")).not.toMatch(
          /organi[sz]ation|entity|entities|operational|autonomous|separate|\bunits?\b/i,
        );
      }
    }
  });

  it("main committees: not marked", () => {
    for (const n of ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"])
      expect(getStaffMark(`${n} Committee`)).toEqual({
        state: "not",
        lines: [
          "No row in A/81/408, table 3A; no line in CEB/2026/HLCM/HR/18, table 1A; no entry in A/80/508, annex, table 1.B.",
        ],
      });
  });

  it("peacekeeping operations and note-7 offices: their own A/80/508 entry", () => {
    expect(getStaffMark("MINUSCA").lines).toEqual([
      "All-staff population of the Secretariat as at 31 December 2024: 1,301 (A/80/508, annex, table 1.B, “MINUSCA”).",
    ]);
    expect(getStaffMark("Ethics Office").lines[0]).toContain("“ETHICS”");
    for (const id of [
      "MINURSO",
      "MONUSCO",
      "UNDOF",
      "UNFICYP",
      "UNIFIL",
      "UNISFA",
      "UNMIK",
      "UNMISS",
      "UNMOGIP",
      "UNTSO",
      "OAJ",
      "UNOMS",
    ]) {
      expect(getStaffMark(id).state).toBe("marked");
      expect(getStaffMark(id).lines[0]).toContain("A/80/508, annex, table 1.B");
    }
  });

  it("IBRD, IDA, IFC: their Articles of Agreement (clause 3)", () => {
    for (const id of ["IBRD", "IDA", "IFC"]) {
      expect(getStaffMark(id).state).toBe("marked");
      expect(getStaffMark(id).lines[0]).toContain(
        "“shall publish an annual report containing an audited statement of its accounts”",
      );
    }
    expect(getStaffMark("WORLD BANK GROUP").state).toBe("neither");
  });

  it("list cards and list headings: neither", () => {
    for (const p of pdfList.placeholders.filter((p) =>
      /list card/i.test(p.note ?? ""),
    ))
      expect(getStaffMark(p.id).state).toBe("neither");
    // headings and organ pages, except the Secretariat's (its own state)
    for (const page of headingListPages)
      expect(getStaffMark(page.entity).state, page.entity).toBe(
        page.entity === "Secretariat" ? "marked" : "neither",
      );
  });

  it("names its generator", () => {
    expect(staffData._about).toMatch(/generate-staff-marks\.js/);
    expect(staffStates._about).toMatch(/generate-staff-marks\.js/);
  });

  it("ships only the states: staff-states.json is the state of each full record", () => {
    expect(staffStates.entries).toEqual(
      Object.fromEntries(
        Object.entries(full).map(([id, rec]) => [id, rec.state]),
      ),
    );
    for (const id of getStaffMarkIds())
      expect(getStaffState(id)).toBe(getStaffMark(id).state);
    expect(getStaffState("no such entry")).toBe("neither");
  });
});
