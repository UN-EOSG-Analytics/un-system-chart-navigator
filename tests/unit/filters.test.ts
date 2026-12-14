import { describe, expect, it } from "vitest";
import cebData from "@/data/ceb-members.json";
import pdfList from "@/data/pdf-entities.json";
import {
  filterConfigs,
  filterNotes,
  filterStatus,
  showControl,
  shownThroughCebLine,
} from "@/lib/constants";
import { getAllEntities } from "@/lib/entities";
import {
  getParts,
  isCebMember,
  matchesOwn,
  matchesShow,
  readShow,
  showParams,
  shownThroughParts,
} from "@/lib/filters";
import { getStaffState } from "@/lib/staffMarks";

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

  it("marks 30 entries, each an entry of this version, and the Secretariat's tile", () => {
    const members = Object.keys(cebData.members);
    expect(members).toHaveLength(31);
    // the member "UN" is the Secretariat (CEB code lists); its organ tile
    expect((cebData.members as Record<string, string>).Secretariat).toBe("UN");
    const all = new Set([
      ...pdfList.entries.map((e) => e.id),
      ...pdfList.placeholders.map((p) => p.id),
      "Secretariat",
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

describe("view control (?show=)", () => {
  it("reads ?show= and maps the older ?staff=1 / ?ceb=1 (ceb wins)", () => {
    const read = (q: string) => readShow(new URLSearchParams(q));
    expect(read("")).toBe(null);
    expect(read("show=staff")).toBe("staff");
    expect(read("show=ceb")).toBe("ceb");
    expect(read("show=bogus")).toBe(null);
    expect(read("staff=1")).toBe("staff");
    expect(read("ceb=1")).toBe("ceb");
    expect(read("staff=1&ceb=1")).toBe("ceb");
    expect(read("staff=0")).toBe(null);
    expect(read("show=staff&ceb=1")).toBe("staff");
    expect(showParams(null)).toEqual([]);
    expect(showParams("staff")).toEqual(["show=staff"]);
    expect(showParams("ceb")).toEqual(["show=ceb"]);
  });

  it("keeps only the entries in the view", () => {
    const count = (show: "staff" | "ceb" | null) =>
      ids().filter((id) => matchesShow(id, show)).length;
    expect(count(null)).toBe(132);
    // 99 marked, plus WORLD BANK GROUP through IBRD, IDA and IFC
    expect(count("staff")).toBe(100);
    expect(count("ceb")).toBe(30);
    // list cards follow the bodies they stand for: only the special political
    // missions have staff entries of their own; no list card is a CEB member
    const cards = pdfList.placeholders.filter((p) =>
      /list card/i.test(p.note ?? ""),
    );
    expect(
      cards.filter((p) => matchesShow(p.id, "staff")).map((p) => p.id),
    ).toEqual(["Special political missions"]);
    for (const p of cards) expect(matchesShow(p.id, "ceb")).toBe(false);
  });

  it("shows a group chip when any of its joined chips is shown, without changing its data", () => {
    expect(getParts("WORLD BANK GROUP")).toEqual(["IBRD", "IDA", "IFC"]);
    expect(getStaffState("WORLD BANK GROUP")).toBe("neither");
    expect(matchesOwn("WORLD BANK GROUP", "staff")).toBe(false);
    expect(matchesShow("WORLD BANK GROUP", "staff")).toBe(true);
    expect(shownThroughParts("WORLD BANK GROUP", "staff")).toEqual([
      "IBRD",
      "IDA",
      "IFC",
    ]);
    expect(shownThroughCebLine(["IBRD", "IDA", "IFC"])).toBe(
      "Shown because IBRD, IDA and IFC are members.",
    );
    expect(shownThroughCebLine(["IBRD"])).toBe(
      "Shown because IBRD is a member.",
    );
    // a group chip that matches itself is not shown "through" its parts
    for (const id of ids())
      for (const key of ["staff", "ceb"] as const)
        if (matchesOwn(id, key))
          expect(shownThroughParts(id, key), id).toEqual([]);
  });

  it("every CEB member is also shown under the staff view (CEB ⊂ staff)", () => {
    const outside = ids().filter(
      (id) => matchesShow(id, "ceb") && !matchesShow(id, "staff"),
    );
    expect(outside).toEqual([]);
    // the Secretariat's tile too: a CEB member (as "UN") with staff
    expect(matchesShow("Secretariat", "ceb")).toBe(true);
    expect(matchesShow("Secretariat", "staff")).toBe(true);
    for (const page of ["GA", "SC", "ECOSOC", "Trusteeship Council"])
      expect(matchesShow(page, "ceb") || matchesShow(page, "staff"), page).toBe(
        false,
      );
  });

  it("labels the control, the status and the CEB note", () => {
    expect(showControl.label).toBe("Show");
    expect(showControl.all).toBe("All");
    expect(filterConfigs.staff.label).toBe("With staff");
    // the staff view puts nothing in the sidebar, so it has no heading there
    expect("heading" in filterConfigs.staff).toBe(false);
    expect(filterConfigs.staff.description).not.toMatch(/panel/);
    expect(filterConfigs.ceb.heading).toBe("CEB membership");
    expect(filterConfigs.staff.description).toMatch(
      /UN system documents report staff or expenses/,
    );
    expect(filterConfigs.ceb.label).toBe("CEB members");
    expect(filterStatus("staff", 97, 132)).toBe(
      "Showing 97 of 132 entries for which UN system documents report staff or expenses.",
    );
    expect(filterStatus("ceb", 30, 132)).toBe(
      "Showing 30 of 132 entries. Each entry’s panel gives the source.",
    );
    expect(filterNotes.ceb).toBe(
      "The United Nations is a member through its Secretariat, as a whole; the Secretariat's departments and offices are not listed separately.",
    );
    expect(filterNotes.staff).toBeUndefined();
  });
});
