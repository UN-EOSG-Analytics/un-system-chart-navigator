import { expect, test, type Page } from "@playwright/test";

// The PDF-entities version, against the real static export: only PDF items
// as entries, list cards that open the sidebar, governing bodies inside their
// entity's sidebar, and PBC/HLPF shown once, each in a box of its own.

const panel = (page: Page) => page.locator("[data-detail-drawer]");
const section = (page: Page, organ: string) =>
  page
    .locator("h2", { hasText: new RegExp(`^${organ}`, "i") })
    .first()
    .locator("xpath=ancestor::div[contains(@class,'animate-in')][1]");

/** A chip by its label, whatever Chart note marks follow it ("UNDP1") */
const chipFor = (page: Page, text: string) =>
  page.locator("button[aria-label^='View details for']", {
    hasText: new RegExp(
      `^${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\d,]*$`,
    ),
  });

test.describe("entries", () => {
  test("collapsed sections expand to show their groups", async ({ page }) => {
    await page.goto("/?expand=false");
    await expect(
      page.locator("[aria-expanded='false'][aria-controls^='principal-organ']"),
    ).toHaveCount(3);
    await page.getByRole("button", { name: "Expand all sections" }).click();
    const ga = section(page, "General Assembly");
    for (const heading of [
      /^Intergovernmental and Expert Bodies$/,
      /^Main Committees$/,
      /^Funds and Programmes/,
    ])
      await expect(ga.getByText(heading)).toBeVisible();
    // Headings the PDF does not print are gone
    for (const heading of [
      "Commissions",
      "Assemblies and Councils",
      "Standing Committees and other bodies",
      "Other Subsidiary Bodies",
      "Committees",
      "International Tribunals",
      "Other Bodies and Committees",
    ])
      await expect(page.getByText(heading, { exact: true })).toHaveCount(0);
    // the heading carries its Chart note mark ("Other Bodies8") and opens
    // its sidebar; there is no "Other bodies" chip
    const otherBodies = section(page, "Economic and Social Council").locator(
      "h2",
      { hasText: /^Other Bodies8$/ },
    );
    await expect(otherBodies).toBeVisible();
    await expect(chipFor(page, "Other bodies")).toHaveCount(0);
    await expect(
      page.locator("[aria-expanded='false'][aria-controls^='principal-organ']"),
    ).toHaveCount(0);
    await otherBodies.getByRole("button").click();
    await expect(page).toHaveURL(/[?&]entity=ecosoc-other-bodies/);
  });

  test("a collapsed chip carries the marks of its hidden category heading", async ({
    page,
  }) => {
    await page.goto("/?expand=false");
    // "Funds and Programmes¹", "Regional Commissions⁶", "Other Bodies⁸"
    await expect(chipFor(page, "UNDP").first()).toHaveText("UNDP1");
    await expect(chipFor(page, "UNEP").first()).toHaveText("UNEP1,6");
    await expect(chipFor(page, "ECA").first()).toHaveText("ECA6");
    await expect(chipFor(page, "CDP").first()).toHaveText("CDP8");
    // expanded, the heading carries the mark and the chip only its own
    await page.getByRole("button", { name: "Expand all sections" }).click();
    await expect(chipFor(page, "UNDP").first()).toHaveText("UNDP");
  });

  for (const show of ["", "&show=staff"])
    test(`a collapsed section shows every entry its expanded view shows${show ? " (With staff)" : ""}`, async ({
      page,
    }) => {
      // chips of each collapsible section's content, by accessible name
      const contents = async () => {
        const out: Record<string, string[]> = {};
        for (const id of await page
          .locator("[aria-controls^='principal-organ']")
          .evaluateAll((els) =>
            els.map((el) => el.getAttribute("aria-controls")!),
          ))
          out[id] = await page
            .locator(`#${id} button[aria-label^='View details for']`, {
              hasNot: page.locator("xpath=ancestor::h2|ancestor::h3"),
            })
            .evaluateAll((els) =>
              els.map((el) => el.getAttribute("aria-label")!),
            );
        return out;
      };
      await page.goto(`/?expand=false${show}`);
      await page.waitForLoadState("networkidle");
      await expect(
        page.locator(
          "[aria-expanded='false'][aria-controls^='principal-organ']",
        ),
      ).toHaveCount(3);
      const collapsed = await contents();
      await page.goto(`/?q=${show}`);
      await page.waitForLoadState("networkidle");
      const expanded = await contents();
      expect(Object.keys(collapsed).sort()).toEqual(
        Object.keys(expanded).sort(),
      );
      for (const id of Object.keys(collapsed)) {
        expect(collapsed[id].length, id).toBeGreaterThan(0);
        expect([...collapsed[id]].sort(), id).toEqual([...expanded[id]].sort());
      }
      const all = Object.values(collapsed).flat().join("\n");
      if (!show)
        for (const name of [
          "Special political missions",
          "Sanctions Committees",
          "Standing committees and ad hoc bodies",
          "International Residual Mechanism",
        ])
          expect(all).toContain(name);
    });

  test("the collapsed row is A–Z by the label shown, list cards included", async ({
    page,
  }) => {
    await page.goto("/?expand=false");
    await page.waitForLoadState("networkidle");
    const texts = await page
      .locator("#principal-organ-sc button[aria-label^='View details for']", {
        hasNot: page.locator("xpath=ancestor::h2|ancestor::h3"),
      })
      .allTextContents();
    const at = (t: string) => texts.indexOf(t);
    for (const t of [
      "MINUSCA",
      "Sanctions Committees",
      "Special political missions",
      "Standing committees and ad hoc bodies",
      "UNTSO",
    ])
      expect(at(t), t).toBeGreaterThanOrEqual(0);
    expect(at("MINUSCA")).toBeLessThan(at("Sanctions Committees"));
    expect(at("Sanctions Committees")).toBeLessThan(
      at("Special political missions"),
    );
    expect(at("Special political missions")).toBeLessThan(
      at("Standing committees and ad hoc bodies"),
    );
    expect(at("Standing committees and ad hoc bodies")).toBeLessThan(
      at("UNTSO"),
    );
  });

  test("Main Committees and peacekeeping operations sit under their printed item", async ({
    page,
  }) => {
    await page.goto("/");
    const ga = section(page, "General Assembly");
    const committees = ga
      .getByText("Main Committees", { exact: true })
      .locator("xpath=..");
    await expect(committees.getByRole("button")).toHaveCount(6);

    const sc = section(page, "Security Council");
    const pko = sc
      .getByText("Peacekeeping operations and special political missions", {
        exact: true,
      })
      .locator("xpath=..");
    await expect(
      pko.getByRole("button", { name: /UNMISS|South Sudan/ }),
    ).toBeVisible();
    await expect(
      pko.getByRole("button", { name: /Special political missions/ }),
    ).toBeVisible();
  });

  test("bodies not on the PDF are gone, from the chart and from search", async ({
    page,
  }) => {
    await page.goto("/?q=unama");
    await expect(
      page.getByText("No entities match the current filters."),
    ).toBeVisible();
    await page.goto("/?entity=unossc");
    await expect(page.getByText("Entity Not Found")).toBeVisible();
  });

  test("every entry is visible at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll("button[aria-label^='View details']")]
        .filter((el) => (el as HTMLElement).offsetParent === null)
        .map((el) => el.textContent),
    );
    expect(hidden).toEqual([]);
    for (const name of [
      "First Committee",
      "Sixth Committee",
      "UNMISS",
      "IBRD",
      "IDA",
      "IFC",
    ])
      await expect(
        page.getByRole("button").filter({ hasText: new RegExp(`^${name}$`) }),
      ).toBeVisible();
  });

  test("Get data links the filtered files", async ({ page, request }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Download entity data/ }).click();
    await expect(page.getByTitle("Download JSON")).toHaveAttribute(
      "href",
      "/pdf-entities/un-entities.json",
    );
    await expect(page.getByTitle("Download Excel")).toHaveCount(0);
    const rows = await (
      await request.get("/pdf-entities/un-entities.json")
    ).json();
    expect(rows.map((r: { entity: string }) => r.entity)).not.toContain(
      "UNICEF EB",
    );
    expect(rows.map((r: { entity: string }) => r.entity)).toContain(
      "First Committee",
    );
  });
});

test.describe("list cards open the sidebar", () => {
  test("a click opens the sidebar, not a new tab", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    let popups = 0;
    context.on("page", () => popups++);
    await section(page, "Security Council")
      .getByRole("button", { name: /Sanctions Committees/ })
      .click();
    await expect(page).toHaveURL(/entity=sanctions-committees/);
    await expect(panel(page)).toBeVisible();
    expect(popups).toBe(0);
  });

  test("the sidebar shows place, labelled link with host, and the disclaimer", async ({
    page,
  }) => {
    await page.goto("/?entity=ga-standing-committees-and-ad-hoc-bodies");
    const p = panel(page);
    await expect(
      p.getByRole("heading", { name: "Standing committees and ad hoc bodies" }),
    ).toBeVisible();
    await expect(
      p.getByText(/General Assembly › Subsidiary organs/),
    ).toBeVisible();
    const link = p
      .getByRole("link", { name: /Subsidiary organs of the General Assembly/ })
      .first();
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toContainText("un.org");
    await expect(link).not.toContainText("www.");
    await expect(p.getByRole("note")).toContainText(
      "information on the functional organization of the General Assembly and is for information purposes only",
    );
  });

  test("a single body without a record (IRMCT) has no list disclaimer", async ({
    page,
  }) => {
    await page.goto("/?entity=irmct");
    await expect(
      panel(page).getByText(
        "International Residual Mechanism for Criminal Tribunals",
      ),
    ).toBeVisible();
    await expect(panel(page).getByRole("note")).toHaveCount(0);
  });
});

test.describe("World Bank Group institutions", () => {
  test("IBRD, IDA and IFC follow WORLD BANK GROUP, joined to it", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("button").filter({ hasText: /^IFC$/ }),
    ).toBeVisible();
    // labels without their Chart note marks ("WORLD BANK GROUP5")
    const labels = (
      await section(page, "Specialized Agencies")
        .getByRole("button")
        .allTextContents()
    ).map((label) => label.replace(/[\d,]+$/, ""));
    const at = labels.indexOf("WORLD BANK GROUP");
    expect(labels.slice(at, at + 4)).toEqual([
      "WORLD BANK GROUP",
      "IBRD",
      "IDA",
      "IFC",
    ]);
  });

  test("each opens a sidebar with name, place and website", async ({
    page,
  }) => {
    await page.goto("/?entity=ibrd");
    const p = panel(page);
    await expect(p.getByRole("heading", { name: "IBRD" })).toBeVisible();
    await expect(
      p.getByText("International Bank for Reconstruction and Development"),
    ).toBeVisible();
    await expect(
      p.getByText("Specialized Agencies › WORLD BANK GROUP"),
    ).toBeVisible();
    await expect(
      p.getByRole("link", { name: /Official website/ }),
    ).toHaveAttribute("href", "https://www.worldbank.org/en/who-we-are/ibrd");
    await expect(p.getByRole("note")).toHaveCount(0);
  });
});

test.describe("governing bodies", () => {
  test("are hidden for now: not in the governed entity's sidebar", async ({
    page,
  }) => {
    await page.goto("/?entity=unicef");
    const p = panel(page);
    await expect(p.getByText(/United Nations Children/).first()).toBeVisible();
    await expect(p.getByText(/Governing bod/)).toHaveCount(0);
    await expect(
      p.getByText(/Executive Board of the United Nations/),
    ).toHaveCount(0);
  });

  test("are not chips on the chart", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: /Executive Board/ }),
    ).toHaveCount(0);
  });

  test("old slugs open the governed entity", async ({ page }) => {
    await page.goto("/?entity=unicef-eb");
    await expect(page.getByText("Entity Not Found")).toHaveCount(0);
    await expect(
      panel(page)
        .getByText(/United Nations Children/)
        .first(),
    ).toBeVisible();
    await page.goto("/?entity=undp-unfpa-unops-eb");
    await expect(
      panel(page).getByText("United Nations Development Programme"),
    ).toBeVisible();
  });
});

test.describe("PBC and HLPF, joined to two organs", () => {
  const chip = (page: Page, name: string) =>
    page.getByRole("button", { name: `View details for ${name}`, exact: true });

  const PBC = "Peacebuilding Commission";
  const HLPF = "High-level Political Forum on Sustainable Development";
  const order = (page: Page) =>
    page
      .locator("[data-organ-section], [data-joint-box]")
      .evaluateAll((els) =>
        els.map(
          (el) =>
            el.getAttribute("data-organ-section") ??
            `box:${el.getAttribute("data-joint-box")}`,
        ),
      );

  test("each is one chip, in a box of its own; the boxes side by side after the GA", async ({
    page,
  }) => {
    await page.goto("/");
    for (const name of [PBC, HLPF]) {
      await expect(chip(page, name)).toHaveCount(1);
      // in no organ's box
      await expect(
        page
          .locator("[data-organ-section]")
          .getByRole("button", { name: `View details for ${name}` }),
      ).toHaveCount(0);
    }
    const sequence = await order(page);
    expect(sequence.slice(0, 5)).toEqual([
      "General Assembly",
      "box:PBC",
      "box:HLPF",
      "Security Council",
      "Economic and Social Council",
    ]);
    // one row
    const top = (id: string) =>
      page
        .locator(`[data-joint-box='${id}']`)
        .evaluate((el) => Math.round(el.getBoundingClientRect().top));
    expect(await top("PBC")).toBe(await top("HLPF"));
    await expect(
      page.getByRole("group", {
        name: `${PBC}, joined to the General Assembly and the Security Council`,
      }),
    ).toBeVisible();
    await expect(page.getByText(/One body|Also under/)).toHaveCount(0);
    await chip(page, PBC).click();
    await expect(page).toHaveURL(/entity=pbc/);
    // the sidebar names both organs
    for (const organ of ["General Assembly", "Security Council"])
      await expect(
        panel(page).getByRole("button", { name: `View details for ${organ}` }),
      ).toBeVisible();
  });

  test("collapsed, the boxes stay; searched, a box stands alone", async ({
    page,
  }) => {
    await page.goto("/?expand=false");
    await expect(
      page.locator("[aria-expanded='false'][aria-controls^='principal-organ']"),
    ).toHaveCount(3);
    await expect(chip(page, PBC)).toBeVisible();
    await expect(chip(page, HLPF)).toBeVisible();
    await page.goto("/?q=peacebuilding");
    await expect(chip(page, PBC)).toBeVisible();
    await expect(chip(page, HLPF)).toHaveCount(0);
  });

  test("hover or focus draws lines to both organs' tiles and marks them", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const tile = (organ: string) =>
      page.locator(`[data-organ-tile='${organ}']`);
    const ga = tile("General Assembly");
    const sc = tile("Security Council");
    const ecosoc = tile("Economic and Social Council");
    const lines = page.locator("[data-joint-connector='PBC'] path");
    await expect(lines).toHaveCount(0);
    await expect(sc).not.toHaveClass(/outline-un-blue/);
    await chip(page, PBC).hover();
    await expect(lines).toHaveCount(2);
    await expect(ga).toHaveClass(/outline-un-blue/);
    await expect(sc).toHaveClass(/outline-un-blue/);
    await expect(ecosoc).not.toHaveClass(/outline-un-blue/);
    await page.mouse.move(0, 0);
    await expect(lines).toHaveCount(0);
    await chip(page, HLPF).focus();
    await expect(
      page.locator("[data-joint-connector='HLPF'] path"),
    ).toHaveCount(2);
    await expect(ga).toHaveClass(/outline-un-blue/);
    await expect(ecosoc).toHaveClass(/outline-un-blue/);
    await expect(sc).not.toHaveClass(/outline-un-blue/);
  });
});

test.describe("view control", () => {
  const group = (page: Page) => page.getByRole("radiogroup", { name: "Show" });
  const seg = (page: Page, name: string) =>
    group(page).getByRole("radio", { name, exact: true });
  const all = (page: Page) => seg(page, "All");
  const staff = (page: Page) => seg(page, "With staff");
  const ceb = (page: Page) => seg(page, "CEB members");
  const chips = (page: Page) =>
    page.locator("button[aria-label^='View details for']:visible", {
      hasNot: page.locator("xpath=ancestor::h2|ancestor::h3"),
    });
  // a chip by its label, with or without a Chart note mark ("WORLD BANK GROUP5")
  test("is one named radio group in the controls row, All by default", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(group(page)).toBeVisible();
    await expect(group(page).getByRole("radio")).toHaveCount(3);
    await expect(all(page)).toBeChecked();
    await expect(page.locator("[data-filter-status]")).toHaveText("");
    await ceb(page).click();
    await expect(ceb(page)).toBeChecked();
    await expect(all(page)).not.toBeChecked();
    await expect(page).toHaveURL(/[?&]show=ceb/);
    await all(page).click();
    await expect(page).not.toHaveURL(/show=/);
  });

  test("hovering a segment dims what it would remove", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-dimmed]")).toHaveCount(0);
    await staff(page).hover();
    await expect(chipFor(page, "First Committee")).toHaveCSS("opacity", "0.5");
    await expect(chipFor(page, "UNICEF")).toHaveCSS("opacity", "1");
    await expect(chipFor(page, "WORLD BANK GROUP")).toHaveCSS("opacity", "1");
    // a joint body's box dims with its chip (PBC has no staff entry)
    await expect(
      page.locator("[data-joint-box='PBC'] > [data-dimmed]"),
    ).toHaveCount(1);
    // a list card dims too
    await expect(chipFor(page, "Sanctions Committees").first()).toHaveAttribute(
      "data-dimmed",
      "",
    );
    await page.mouse.move(2, 600);
    await expect(page.locator("[data-dimmed]")).toHaveCount(0);
    // PBC and HLPF are one chip each
    await expect(chips(page)).toHaveCount(129);
  });

  test("selecting a view removes the entries outside it; list cards follow their bodies", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await staff(page).click();
    await expect(page).toHaveURL(/[?&]show=staff/);
    await expect(chips(page)).toHaveCount(98);
    // JIU: from the CEB personnel data, where the three documents are silent
    await expect(chipFor(page, "JIU")).toBeVisible();
    await expect(chipFor(page, "First Committee")).toHaveCount(0);
    // list cards: the missions have staff entries of their own, the
    // committees and commissions do not
    await expect(chipFor(page, "Special political missions")).toBeVisible();
    for (const card of [
      "Sanctions Committees",
      "Standing committees and ad hoc bodies",
    ])
      await expect(chipFor(page, card)).toHaveCount(0);
    // nothing dimmed but the organ tiles with no state of their own (GA, SC,
    // ECOSOC, Trusteeship Council), which a view always dims
    await expect(page.locator("[data-dimmed]")).toHaveText([
      /^General Assembly/i,
      /^Security Council/i,
      /^Economic and Social Council/i,
      /^Trusteeship Council/i,
    ]);
    await expect(page.locator("[data-filter-status]")).toHaveText(
      "Showing 99 of 130 entries for which UN system documents report staff or expenses.",
    );
    await expect(staff(page)).toHaveAccessibleDescription(
      /UN system documents report staff or expenses/,
    );
    await expect(page.locator("[data-filter-note]")).toHaveCount(0);
    // a heading left with no items is gone (Main Committees)
    await expect(
      page.getByText("Main Committees", { exact: true }),
    ).toHaveCount(0);
  });

  test("a group chip is shown through its parts; every CEB member is in the staff view", async ({
    page,
  }) => {
    await page.goto("/?show=staff");
    for (const id of ["WORLD BANK GROUP", "IBRD", "IDA", "IFC"])
      await expect(chipFor(page, id)).toBeVisible();
    const staffIds = await chips(page).allTextContents();
    await page.goto("/?show=ceb");
    await expect(chips(page)).toHaveCount(30);
    const cebIds = await chips(page).allTextContents();
    expect(cebIds.filter((id) => !staffIds.includes(id))).toEqual([]);
    // the staff data decides what is shown, nothing more: no sidebar line
    await page.goto("/?entity=world-bank-group&show=staff");
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator("[data-filter-lines]")).toHaveCount(0);
    await expect(panel(page)).not.toContainText(/Shown because|are marked/);
  });

  test("older ?staff=1 / ?ceb=1 URLs load and map to ?show= (ceb wins)", async ({
    page,
  }) => {
    await page.goto("/?staff=1&ceb=1");
    await expect(ceb(page)).toBeChecked();
    await expect(page).toHaveURL(/[?&]show=ceb/);
    await expect(page).not.toHaveURL(/staff=1|ceb=1/);
    await expect(chips(page)).toHaveCount(30);
    await page.goto("/?staff=1");
    await expect(staff(page)).toBeChecked();
    await expect(page).toHaveURL(/[?&]show=staff/);
  });

  test("CEB members: members only, not their parts; the UN note", async ({
    page,
  }) => {
    await page.goto("/?show=ceb");
    await expect(chips(page)).toHaveCount(30);
    for (const id of ["WORLD BANK GROUP", "IOM", "UNOPS", "UN-Women"])
      await expect(chipFor(page, id)).toBeVisible();
    for (const id of ["IBRD", "DESA", "ITC", "UNAIDS"])
      await expect(chipFor(page, id)).toHaveCount(0);
    await expect(page.locator("[data-filter-note=ceb]")).toHaveText(
      "The United Nations is a member through its Secretariat, as a whole; the Secretariat's departments and offices are not listed separately.",
    );
    // organs with nothing left keep only their title
    await expect(section(page, "Trusteeship Council")).toBeVisible();
    await expect(
      section(page, "Security Council").locator(
        "button[aria-label^='View details for']:not(h2 *):not(h3 *)",
      ),
    ).toHaveCount(0);
  });

  test("under a view an organ tile follows the sidebar it opens: the ICJ entry, the Secretariat's page, the others dimmed", async ({
    page,
  }) => {
    const dimmed = async () => {
      const out: Record<string, boolean> = {};
      for (const section of await page.locator("[data-organ-section]").all())
        out[(await section.getAttribute("data-organ-section"))!] =
          (await section.locator("[data-dimmed]:has(h2)").count()) > 0;
      return out;
    };
    await page.goto("/");
    expect(Object.values(await dimmed()).some(Boolean)).toBe(false);
    await page.goto("/?show=staff");
    await expect(staff(page)).toBeChecked();
    expect(await dimmed()).toMatchObject({
      "General Assembly": true,
      Secretariat: false,
      "International Court of Justice": false,
      "Trusteeship Council": true,
      "Specialized Agencies": false,
    });
    await page.goto("/?show=ceb");
    await expect(ceb(page)).toBeChecked();
    expect(await dimmed()).toMatchObject({
      "General Assembly": true,
      "Security Council": true,
      Secretariat: false,
      "International Court of Justice": true,
      "Trusteeship Council": true,
    });
  });

  test("keyboard: radio-group arrows move and select", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Radix selects on the focus an arrow moves (a timeout after keydown);
    // hold the key as a person would, so keyup does not come first
    const arrow = (key: string) => page.keyboard.press(key, { delay: 60 });
    await all(page).focus();
    await arrow("ArrowRight");
    await expect(staff(page)).toBeFocused();
    await expect(staff(page)).toBeChecked();
    await expect(chipFor(page, "First Committee")).toHaveCount(0);
    await arrow("ArrowRight");
    await expect(ceb(page)).toBeChecked();
    await expect(chipFor(page, "DESA")).toHaveCount(0);
    await arrow("ArrowRight"); // loops
    await expect(all(page)).toBeChecked();
    await expect(page).not.toHaveURL(/show=/);
    await arrow("ArrowLeft");
    await expect(ceb(page)).toBeChecked();
  });

  test("combines with search and with collapsed sections", async ({ page }) => {
    await page.goto("/?q=committee&show=staff");
    await expect(page.locator("#entity-search")).toHaveValue("committee");
    await expect(chips(page)).toHaveCount(0);
    await expect(page.getByText(/No entities match/)).toBeVisible();
    await page.goto("/?show=ceb&expand=false");
    const ga = section(page, "General Assembly");
    await expect(
      ga.locator("[aria-expanded='false'][aria-controls^='principal-organ']"),
    ).toHaveCount(1);
    await expect(chipFor(page, "UNICEF")).toBeVisible();
    await expect(chipFor(page, "First Committee")).toHaveCount(0);
  });

  test("sidebars: no staff data under With staff; the CEB line under CEB members", async ({
    page,
  }) => {
    for (const slug of ["unicef", "desa", "minusca", "world-bank-group"]) {
      await page.goto(`/?entity=${slug}&show=staff`);
      await expect(panel(page)).toBeVisible();
      await expect(panel(page).locator("[data-filter-lines]")).toHaveCount(0);
      await expect(panel(page)).not.toContainText(
        /Staff or expenses|A\/81\/408|A\/80\/508|HLCM|Articles of Agreement|Shown because/,
      );
    }
    await page.goto("/?entity=unicef&show=ceb");
    await expect(panel(page).locator("[data-filter-lines=ceb]")).toContainText(
      /^CEB membership\s*Member of the UN System Chief Executives Board for Coordination \(unsceb\.org\/board-members, as at \d{1,2} \w+ \d{4}\)\.$/i,
    );
    await page.goto("/?entity=desa&show=ceb");
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator("[data-filter-lines]")).toHaveCount(0);
    await page.goto("/?entity=unicef");
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator("[data-filter-lines]")).toHaveCount(0);
  });

  test("a chip opened in a view keeps the view in the URL", async ({
    page,
  }) => {
    await page.goto("/?show=ceb");
    await page.waitForLoadState("networkidle");
    await chipFor(page, "UNICEF").click();
    await expect(page).toHaveURL(/entity=unicef&show=ceb/);
    await expect(panel(page).locator("[data-filter-lines=ceb]")).toBeVisible();
  });

  test("fits on one row at 375 px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const g = (await group(page).boundingBox())!;
    expect(g.x).toBeGreaterThanOrEqual(0);
    expect(g.x + g.width).toBeLessThanOrEqual(375);
    expect(g.height).toBeLessThan(44); // one row
    await staff(page).click();
    await expect(staff(page)).toBeChecked();
    const status = (await page.locator("[data-filter-status]").boundingBox())!;
    expect(status.y).toBeGreaterThan(g.y + g.height);
  });
});

test.describe("footer", () => {
  test("keeps the Chart's disclaimer and adds the methodological note", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByText(
        /^This Chart is intended to provide a graphical reflection of the functional organization of the United Nations system and is for informational purposes only\./,
      ),
    ).toBeVisible();
    await expect(page.locator("[data-methodology-note]")).toHaveText(
      "This webpage is based on the UN System Chart published by the Department of Global Communications and may be updated from time to time. Methodology",
    );
    await expect(
      page.locator("[data-methodology-note] a", {
        hasText: "UN System Chart",
      }),
    ).toHaveAttribute(
      "href",
      "https://www.un.org/delegate/page/un-system-chart",
    );
    await expect(
      page.locator("[data-methodology-note] a", { hasText: "Methodology" }),
    ).toHaveAttribute("href", "/about/#methodology");
  });
});

test.describe("headings that link to lists open the sidebar", () => {
  test("SUBSIDIARY ORGANS stays a heading and opens the list sidebar", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    let popups = 0;
    context.on("page", () => popups++);
    const heading = section(page, "General Assembly").getByRole("heading", {
      level: 3,
      name: /Subsidiary organs/i,
    });
    const button = heading.getByRole("button", {
      name: "View details for Subsidiary organs, General Assembly",
    });
    // The search box takes focus on mount; wait for that before tabbing in.
    await expect(page.locator("#entity-search")).toBeFocused();
    await button.focus();
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/entity=ga-subsidiary-organs/);
    const p = panel(page);
    await expect(
      p.getByText("General Assembly › Subsidiary organs"),
    ).toBeVisible();
    await expect(p.getByRole("link", { name: /un\.org/ })).toHaveAttribute(
      "href",
      "https://www.un.org/en/ga/about/subsidiary/index.shtml",
    );
    await expect(p.getByRole("note")).toContainText("legal status");
    expect(popups).toBe(0);
  });

  test("in a collapsed section, Enter on the heading opens the sidebar and leaves the section as it is", async ({
    page,
  }) => {
    await page.goto("/?expand=false");
    const ga = section(page, "General Assembly");
    const toggle = ga.locator("[aria-controls^='principal-organ']");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    const button = ga.getByRole("button", {
      name: "View details for Subsidiary organs, General Assembly",
      exact: true,
    });
    await expect(page.locator("#entity-search")).toBeFocused();
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/entity=ga-subsidiary-organs/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("Specialized Agencies opens the sidebar", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("button", { name: "View details for Specialized Agencies" })
      .click();
    await expect(page).toHaveURL(/entity=specialized-agencies-list/);
  });

  test("organ titles open the organ's sidebar; no heading links out", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("button", { name: "View details for General Assembly" })
      .first()
      .click();
    await expect(page).toHaveURL(/entity=ga\b/);
    await expect(
      page.locator("[data-detail-drawer]").getByRole("link", {
        name: /General Assembly website/,
      }),
    ).toHaveAttribute("href", "https://www.un.org/ga/");
    await page
      .getByRole("button", {
        name: "View details for International Court of Justice",
      })
      .first()
      .click();
    await expect(page).toHaveURL(/entity=icj\b/);
    for (const href of [
      "https://www.un.org/ga/",
      "https://main.un.org/securitycouncil/",
      "https://ecosoc.un.org/",
      "https://www.icj-cij.org/home",
    ])
      await expect(page.locator(`main a[href='${href}']`)).toHaveCount(0);
    // No heading in the chart links out to a list of bodies any more
    for (const href of [
      "https://www.un.org/en/ga/about/subsidiary/index.shtml",
      "https://main.un.org/securitycouncil/en/other-subsidiary-organs",
      "https://ecosoc.un.org/about-us/ecosoc-subsidiary-bodies",
      "https://www.un.org/about-us/specialized-agencies",
      "https://main.un.org/securitycouncil/content/repertoire/international-tribunals",
    ])
      await expect(page.locator(`main a[href='${href}']`)).toHaveCount(0);
  });
});
