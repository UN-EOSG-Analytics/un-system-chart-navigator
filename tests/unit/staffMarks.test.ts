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

  it("counts: 100 marked (99 entries and the Secretariat), 32 not, 1 neither", () => {
    expect(states()).toEqual({ marked: 100, not: 32, neither: 1 });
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

  it("list cards follow the bodies they stand for; list headings: neither", () => {
    const cards = pdfList.placeholders.filter((p) =>
      /list card/i.test(p.note ?? ""),
    );
    expect(cards.map((p) => [p.id, getStaffMark(p.id).state])).toEqual([
      ["GA standing committees and ad hoc bodies", "not"],
      ["SC standing committees and ad hoc bodies", "not"],
      ["Sanctions Committees", "not"],
      ["Special political missions", "marked"],
      ["Other", "not"],
    ]);
    expect(getStaffMark("Special political missions").lines).toEqual([
      "All-staff population of the Secretariat as at 31 December 2024, by mission: “UNAMA” 920, “UNSMIL” 312, “UNVMC” 285, “UNTMIS” 262 and “UNMHA” 122 (A/80/508, annex, table 1.B).",
      "A/81/5 (Vol. I) reports their expenditure among the “special political missions under section 3, Political affairs”.",
    ]);
    expect(getStaffMark("Sanctions Committees").lines[1]).toMatch(
      /^Secretariat teams that serve some of these bodies .*“ATSMT”.*“POE-YEMEN”\.$/,
    );
    // headings and organ pages, except the Secretariat's (its own state)
    for (const page of headingListPages)
      expect(getStaffState(page.entity), page.entity).toBe(
        page.entity === "Secretariat" ? "marked" : "neither",
      );
  });

  it("JIU: the CEB personnel data, the only entry marked from it", () => {
    expect(getStaffMark("JIU")).toEqual({
      state: "marked",
      lines: [
        "Staff as at 31 December 2025: 31 (CEB personnel data, unsceb.org/data-download, fetched 14 December 2026, row “2025,JIU,NA,31”).",
      ],
    });
    const fromWeb = Object.entries(full)
      .filter(([, rec]) =>
        rec.lines.some((l) => l.includes("CEB personnel data")),
      )
      .map(([id]) => id);
    expect(fromWeb).toEqual(["JIU"]);
    // CTC and the Sanctions Committees stay hidden
    expect(getStaffState("CTC")).toBe("not");
    expect(getStaffState("Sanctions Committees")).toBe("not");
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
