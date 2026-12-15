import { describe, expect, it } from "vitest";
import { chipLayoutId, collapseScrollTarget } from "@/lib/motion";

describe("chipLayoutId", () => {
  it("is the same for an entry in its preview row and its section", () => {
    expect(chipLayoutId("UN-Women", "General Assembly")).toBe(
      "chip-general-assembly-un-women",
    );
  });

  it("differs per organ, so a body shown under two organs has two chips", () => {
    expect(chipLayoutId("PBC", "General Assembly")).not.toBe(
      chipLayoutId("PBC", "Security Council"),
    );
  });
});

describe("collapseScrollTarget", () => {
  it("leaves the scroll alone when the heading is in view", () => {
    expect(collapseScrollTarget(200, 1000, 150)).toBeNull();
    expect(collapseScrollTarget(150, 1000, 150)).toBeNull();
  });

  it("brings a heading half under the sticky controls back just below them", () => {
    // heading 15px under the bar's bottom edge: scroll up 15px plus the gap
    expect(collapseScrollTarget(135, 1000, 150)).toBe(1000 - 15 - 8);
  });

  it("never scrolls above the top of the page", () => {
    expect(collapseScrollTarget(-500, 100, 150)).toBe(0);
  });
});
