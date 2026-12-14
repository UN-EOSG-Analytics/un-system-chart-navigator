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
  test("both chips say where else it appears and open one sidebar", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
    const ga = section(page, "General Assembly").getByRole("button", {
      name: /Peacebuilding Commission/,
    });
    const sc = section(page, "Security Council").getByRole("button", {
      name: /Peacebuilding Commission/,
    });
    await expect(ga).toHaveAccessibleName(/also under the security council/i);
    await expect(sc).toHaveAccessibleName(/also under the general assembly/i);
    await expect(
      section(page, "General Assembly").getByText(
        "Also under the Security Council",
      ),
    ).toBeVisible();
    await sc.click();
    await expect(page).toHaveURL(/entity=pbc/);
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
