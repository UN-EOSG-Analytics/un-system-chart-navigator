import { expect, test, type Page } from "@playwright/test";

// The PDF-entities version, against the real static export: only PDF items
// as entries, list cards that open the sidebar, governing bodies inside their
// entity's sidebar, and PBC/HLPF marked as one body shown in two places.

const panel = (page: Page) => page.locator("div[class*='shadow-2xl']");
const section = (page: Page, organ: string) =>
  page
    .locator("h2", { hasText: new RegExp(`^${organ}`, "i") })
    .first()
    .locator("xpath=ancestor::div[contains(@class,'animate-in')][1]");

test.describe("entries", () => {
  test("collapsed sections expand to show their groups", async ({ page }) => {
    await page.goto("/");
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
    await expect(
      section(page, "Economic and Social Council").getByText("Other Bodies", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.locator("[aria-expanded='false'][aria-controls^='principal-organ']"),
    ).toHaveCount(0);
  });

  test("Main Committees and peacekeeping operations sit under their printed item", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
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
    await page.goto("/?expand=true");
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
    await page.goto("/?expand=true");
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
    await page.goto("/?expand=true");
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
    const link = p.getByRole("link", { name: /Committees/ }).first();
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toContainText("www.un.org");
    await expect(p.getByRole("note")).toContainText(
      "does not necessarily express the legal status of any body",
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
    const labels = await section(page, "Specialized Agencies")
      .getByRole("button")
      .allTextContents();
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
    await expect(
      p.getByRole("heading", {
        name: "International Bank for Reconstruction and Development",
      }),
    ).toBeVisible();
    await expect(
      p.getByText("Specialized Agencies › WORLD BANK GROUP"),
    ).toBeVisible();
    await expect(
      p.getByRole("link", { name: /Official Website/ }),
    ).toHaveAttribute("href", "https://www.worldbank.org/en/who-we-are/ibrd");
    await expect(p.getByRole("note")).toHaveCount(0);
  });
});

test.describe("governing bodies", () => {
  test("appear in the governed entity's sidebar", async ({ page }) => {
    await page.goto("/?entity=unicef");
    const p = panel(page);
    await expect(p.getByText("Governing body", { exact: true })).toBeVisible();
    await expect(
      p.getByText("Executive Board of the United Nations Children's Fund"),
    ).toBeVisible();
  });

  test("are not chips on the chart", async ({ page }) => {
    await page.goto("/?expand=true");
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

test.describe("PBC shown under two organs", () => {
  test("both chips are plain chips that open one sidebar", async ({ page }) => {
    await page.goto("/?expand=true");
    const ga = section(page, "General Assembly").getByRole("button", {
      name: "View details for Peacebuilding Commission",
      exact: true,
    });
    const sc = section(page, "Security Council").getByRole("button", {
      name: "View details for Peacebuilding Commission",
      exact: true,
    });
    await expect(ga).toBeVisible();
    await expect(page.getByText(/One body|Also under/)).toHaveCount(0);
    await sc.click();
    await expect(page).toHaveURL(/entity=pbc/);
    await expect(panel(page).getByText(/One body/)).toHaveCount(0);
  });

  test("both placements light up together on hover, focus and open sidebar", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const placements = page.locator("[data-joint='PBC']");
    await expect(placements).toHaveCount(2);
    const linked = page.locator("[data-joint='PBC'][data-joint-linked]");
    await expect(linked).toHaveCount(0);
    await placements.nth(1).locator("button").hover();
    await expect(linked).toHaveCount(2);
    await expect(
      page.locator("[data-joint='HLPF'][data-joint-linked]"),
    ).toHaveCount(0);
    await page.mouse.move(0, 0);
    await expect(linked).toHaveCount(0);
    await placements.first().locator("button").focus();
    await expect(linked).toHaveCount(2);
    await page.goto("/?entity=pbc");
    await expect(panel(page)).toBeVisible();
    await expect(linked).toHaveCount(2);
  });
});

test.describe("filters", () => {
  const box = (page: Page, name: string) =>
    page.getByRole("checkbox", { name });
  const staff = (page: Page) => box(page, "Staff or expenses reported");
  const ceb = (page: Page) => box(page, "CEB members");
  const chips = (page: Page) =>
    page.locator("button[aria-label^='View details for']:visible", {
      hasNot: page.locator("xpath=ancestor::h2|ancestor::h3"),
    });
  const chipFor = (page: Page, text: string) =>
    page.locator("button[aria-label^='View details for']", {
      hasText: new RegExp(`^${text}$`),
    });

  test("are checkboxes in the controls row, unchecked by default", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    for (const c of [staff(page), ceb(page)]) {
      await expect(c).toBeVisible();
      await expect(c).not.toBeChecked();
    }
    await expect(page.locator("[data-filter-status]")).toHaveText("");
    // The label is clickable
    await page.locator("[data-filter=ceb]").getByText("CEB members").click();
    await expect(ceb(page)).toBeChecked();
    await expect(page).toHaveURL(/[?&]ceb=1/);
  });

  test("hovering an unchecked filter dims what it would remove", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-dimmed]")).toHaveCount(0);
    await page.locator("[data-filter=staff]").hover();
    await expect(chipFor(page, "First Committee")).toHaveCSS("opacity", "0.5");
    await expect(chipFor(page, "UNICEF")).toHaveCSS("opacity", "1");
    // a list card dims too
    await expect(chipFor(page, "Sanctions Committees").first()).toHaveAttribute(
      "data-dimmed",
      "",
    );
    await page.mouse.move(2, 600);
    await expect(page.locator("[data-dimmed]")).toHaveCount(0);
    await expect(chips(page)).toHaveCount(133);
  });

  test("checking removes unmatched items, list cards included", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
    await page.waitForLoadState("networkidle");
    await staff(page).check();
    await expect(page).toHaveURL(/[?&]staff=1/);
    await expect(chips(page)).toHaveCount(96);
    await expect(chipFor(page, "First Committee")).toHaveCount(0);
    await expect(chipFor(page, "Sanctions Committees")).toHaveCount(0);
    await expect(page.locator("[data-dimmed]")).toHaveCount(0);
    await expect(page.locator("[data-filter-status]")).toHaveText(
      "Showing 97 of 132 entries. Each entry\u2019s panel gives the source.",
    );
    // a heading left with no items is gone (Main Committees)
    await expect(
      page.getByText("Main Committees", { exact: true }),
    ).toHaveCount(0);
  });

  test("both checked keep the entries matching both; from the URL", async ({
    page,
  }) => {
    await page.goto("/?staff=1&ceb=1&expand=true");
    await expect(staff(page)).toBeChecked();
    await expect(ceb(page)).toBeChecked();
    await expect(chips(page)).toHaveCount(29);
    await expect(chipFor(page, "UNICEF")).toBeVisible();
    await expect(chipFor(page, "WORLD BANK GROUP")).toHaveCount(0);
    // organs with nothing left keep only their title
    await expect(section(page, "Trusteeship Council")).toBeVisible();
    await expect(
      section(page, "Security Council").locator(
        "button[aria-label^='View details for']:not(h2 *):not(h3 *)",
      ),
    ).toHaveCount(0);
  });

  test("CEB members: members only, not their parts", async ({ page }) => {
    await page.goto("/?ceb=1&expand=true");
    await expect(chips(page)).toHaveCount(30);
    for (const id of ["WORLD BANK GROUP", "IOM", "UNOPS", "UN-Women"])
      await expect(chipFor(page, id)).toBeVisible();
    for (const id of ["IBRD", "DESA", "ITC", "UNAIDS PCB"])
      await expect(chipFor(page, id)).toHaveCount(0);
  });

  test("keyboard: focus previews, Space toggles", async ({ page }) => {
    await page.goto("/?expand=true");
    await page.waitForLoadState("networkidle");
    await ceb(page).focus();
    await expect(chipFor(page, "DESA")).toHaveAttribute("data-dimmed", "");
    await page.keyboard.press("Space");
    await expect(ceb(page)).toBeChecked();
    await expect(chipFor(page, "DESA")).toHaveCount(0);
    await page.keyboard.press("Space");
    await expect(ceb(page)).not.toBeChecked();
    await expect(page).not.toHaveURL(/ceb=/);
  });

  test("combine with search and with collapsed sections", async ({ page }) => {
    await page.goto("/?q=committee&staff=1");
    await expect(page.locator("#entity-search")).toHaveValue("committee");
    await expect(chips(page)).toHaveCount(0);
    await expect(page.getByText(/No entities match/)).toBeVisible();
    await page.goto("/?ceb=1");
    const ga = section(page, "General Assembly");
    await expect(
      ga.locator("[aria-expanded='false'][aria-controls^='principal-organ']"),
    ).toHaveCount(1);
    await expect(chipFor(page, "UNICEF")).toBeVisible();
    await expect(chipFor(page, "First Committee")).toHaveCount(0);
  });

  test("sidebars give the sourced lines of the checked filters", async ({
    page,
  }) => {
    await page.goto("/?entity=unicef&staff=1&ceb=1");
    const p = panel(page);
    await expect(p.locator("[data-filter-lines=staff]")).toContainText(
      /Expenses 2025: US\$ 8,576,243 thousand \(A\/81\/408, table 3A, “UNICEF”\)/,
    );
    await expect(p.locator("[data-filter-lines=ceb]")).toContainText(
      /^CEB membership\s*Member of the UN System Chief Executives Board for Coordination \(unsceb\.org\/board-members, as at \d{1,2} \w+ \d{4}\)\.$/i,
    );
    for (const [slug, line] of [
      ["desa", /“DESA”/],
      ["first-committee", /No row in A\/81\/408, table 3A/],
      ["minusca", /1,301 \(A\/80\/508, annex, table 1\.B, “MINUSCA”\)/],
      [
        "ibrd",
        /Articles of Agreement provide that it “shall publish an annual report/,
      ],
    ] as const) {
      await page.goto(`/?entity=${slug}&staff=1`);
      await expect(
        panel(page).locator("[data-filter-lines=staff]"),
      ).toContainText(line);
    }
    await page.goto("/?entity=desa&ceb=1");
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator("[data-filter-lines]")).toHaveCount(0);
    await page.goto("/?entity=unicef");
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator("[data-filter-lines]")).toHaveCount(0);
  });

  test("a chip opened while filtered keeps the filters in the URL", async ({
    page,
  }) => {
    await page.goto("/?ceb=1");
    await page.waitForLoadState("networkidle");
    await chipFor(page, "UNICEF").click();
    await expect(page).toHaveURL(/entity=unicef&ceb=1/);
    await expect(panel(page).locator("[data-filter-lines=ceb]")).toBeVisible();
  });

  test("labelled and usable at 375 px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    for (const name of ["Staff or expenses reported", "CEB members"]) {
      const label = page.locator("label", { hasText: name });
      await expect(label).toBeVisible();
      const b = (await label.boundingBox())!;
      expect(b.x + b.width).toBeLessThanOrEqual(375);
    }
    const s = (await page.locator("[data-filter=staff]").boundingBox())!;
    const c = (await page.locator("[data-filter=ceb]").boundingBox())!;
    expect(Math.abs(s.y - c.y)).toBeLessThan(2); // one row
    await page.locator("[data-filter=staff]").click();
    await expect(staff(page)).toBeChecked();
    const status = (await page.locator("[data-filter-status]").boundingBox())!;
    expect(status.y).toBeGreaterThan(s.y + s.height);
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
      "This view shows the items of the published UN System Chart and the offices named in its notes, together with the Main Committees of the General Assembly and the peacekeeping operations, listed individually.",
    );
  });
});

test.describe("headings that link to lists open the sidebar", () => {
  test("SUBSIDIARY ORGANS stays a heading and opens the list sidebar", async ({
    page,
    context,
  }) => {
    await page.goto("/?expand=true");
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
    await page.goto("/");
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
    await page.goto("/?expand=true");
    await page
      .getByRole("button", { name: "View details for Specialized Agencies" })
      .click();
    await expect(page).toHaveURL(/entity=specialized-agencies-list/);
  });

  test("organ titles linking to the organ's home page stay links", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
    await expect(
      section(page, "General Assembly").getByRole("link", {
        name: /General Assembly/,
      }),
    ).toHaveAttribute("href", "https://www.un.org/ga/");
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
