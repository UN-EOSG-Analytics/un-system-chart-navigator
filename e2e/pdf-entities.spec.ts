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
  const caption =
    "One body, shown under both the General Assembly and the Security Council";

  test("both chips carry the same caption and open one sidebar", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
    const ga = section(page, "General Assembly").getByRole("button", {
      name: /Peacebuilding Commission/,
    });
    const sc = section(page, "Security Council").getByRole("button", {
      name: /Peacebuilding Commission/,
    });
    for (const chip of [ga, sc])
      await expect(chip).toHaveAccessibleName(
        `View details for Peacebuilding Commission (one body, shown under both the General Assembly and the Security Council)`,
      );
    for (const organ of ["General Assembly", "Security Council"])
      await expect(section(page, organ).getByText(caption)).toBeVisible();
    await expect(page.getByText(/Also under/)).toHaveCount(0);
    await sc.click();
    await expect(page).toHaveURL(/entity=pbc/);
    await expect(panel(page).locator("[data-joint-note]")).toHaveText(
      `${caption}.`,
    );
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

test.describe("staff toggle", () => {
  const sw = (page: Page) =>
    page.getByRole("switch", { name: "Staff or expenses reported" });
  const chips = (page: Page, state: string) =>
    page.locator(`button[data-staff='${state}']:visible`);

  test("is a switch, off by default, and writes ?staff=1", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(sw(page)).toHaveAttribute("aria-checked", "false");
    await expect(page.locator("button[data-staff]")).toHaveCount(0);
    await expect(page.locator("[data-staff-notice]")).toHaveCount(0);
    await sw(page).click();
    await expect(sw(page)).toHaveAttribute("aria-checked", "true");
    await expect(page).toHaveURL(/[?&]staff=1/);
    await expect(page.locator("[data-staff-notice]")).toContainText(
      "The highlight marks the items of the Chart for which a document reports staff or expenses",
    );
    await sw(page).click();
    await expect(sw(page)).toHaveAttribute("aria-checked", "false");
    await expect(page).not.toHaveURL(/staff=/);
  });

  test("from the URL: dims only the unmarked chips", async ({ page }) => {
    // All sections open, so every chip of the version is on the page
    await page.goto("/?staff=1&expand=true");
    await expect(sw(page)).toHaveAttribute("aria-checked", "true");
    // PBC and HLPF are shown twice
    await expect(chips(page, "not")).toHaveCount(31);
    await expect(chips(page, "marked")).toHaveCount(96);
    await expect(chips(page, "neither")).toHaveCount(6);
    await expect(chips(page, "not").first()).toHaveCSS("opacity", "0.5");
    await expect(chips(page, "marked").first()).toHaveCSS("opacity", "1");
    await expect(chips(page, "neither").first()).toHaveCSS("opacity", "1");
  });

  test("dims the chips of collapsed sections too", async ({ page }) => {
    await page.goto("/?staff=1");
    await page.waitForLoadState("networkidle");
    const ga = section(page, "General Assembly");
    await expect(
      ga.locator("[aria-expanded='false'][aria-controls^='principal-organ']"),
    ).toHaveCount(1);
    const first = ga.locator("button[data-staff='not']", {
      hasText: "First Committee",
    });
    await expect(first).toBeVisible();
    await expect(first).toHaveCSS("opacity", "0.5");
    await expect(
      ga.locator("button[data-staff='marked']", { hasText: "UNICEF" }),
    ).toHaveCSS("opacity", "1");
  });

  test("combines with search", async ({ page }) => {
    await page.goto("/?q=committee&staff=1");
    await expect(page.locator("#entity-search")).toHaveValue("committee");
    await expect(sw(page)).toHaveAttribute("aria-checked", "true");
    await expect(
      chips(page, "not").filter({ hasText: "First Committee" }),
    ).toHaveCount(1);
    await expect(chips(page, "marked")).toHaveCount(0);
  });

  test("sidebars show their sourced lines while it is on", async ({ page }) => {
    const cases: [string, RegExp][] = [
      [
        "unicef",
        /Expenses 2025: US\$ 8,576,243 thousand \(A\/81\/408, table 3A, “UNICEF”\)/,
      ],
      ["desa", /“DESA”/],
      ["first-committee", /No row in A\/81\/408, table 3A/],
      ["minusca", /1,301 \(A\/80\/508, annex, table 1\.B, “MINUSCA”\)/],
      [
        "ibrd",
        /Articles of Agreement provide that it “shall publish an annual report/,
      ],
    ];
    for (const [slug, line] of cases) {
      await page.goto(`/?entity=${slug}&staff=1`);
      const lines = panel(page).locator("[data-staff-lines]");
      await expect(lines).toContainText("Staff or expenses reported");
      await expect(lines).toContainText(line);
    }
    await page.goto("/?entity=unicef");
    await expect(panel(page)).toBeVisible();
    await expect(panel(page).locator("[data-staff-lines]")).toHaveCount(0);
  });

  test("a chip opened while on keeps the toggle in the URL", async ({
    page,
  }) => {
    await page.goto("/?staff=1");
    await page.waitForLoadState("networkidle");
    await page
      .getByRole("button", {
        name: "View details for United Nations Children's Fund",
      })
      .click();
    await expect(page).toHaveURL(/entity=unicef&staff=1/);
    await expect(panel(page).locator("[data-staff-lines]")).toBeVisible();
  });

  test("labelled and usable at 375 px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(
      page.getByText("Staff or expenses reported", { exact: true }),
    ).toBeVisible();
    const box = (await sw(page).boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    await sw(page).click();
    await expect(chips(page, "not").first()).toBeVisible();
    // the notice does not sit under the fixed controls
    const notice = (await page.locator("[data-staff-notice]").boundingBox())!;
    const bar = (await sw(page).boundingBox())!;
    expect(notice.y).toBeGreaterThan(bar.y + bar.height);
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

  test("International Tribunals and Specialized Agencies open the sidebar", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
    await page
      .getByRole("button", {
        name: "View details for International Tribunals, Security Council",
      })
      .click();
    await expect(page).toHaveURL(/entity=sc-international-tribunals/);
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
