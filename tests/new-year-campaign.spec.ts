import { expect, test } from "@playwright/test";
import { localOrigin, suppressSeasonalTheme, suppressSitePromo } from "./support/qa-helpers";

const HUB = "/new-year-new-career";
const FRONT_OFFICE = "/new-year-new-career/front-office";
const GUIDE = "/resources/new-year-new-career-dental-career-2027";

test.beforeEach(async ({ context }) => {
  await suppressSeasonalTheme(context);
  await suppressSitePromo(context);
});

for (const path of [HUB, FRONT_OFFICE, GUIDE]) {
  test(`${path} is indexable, canonical, and listed in the sitemap and llms.txt`, async ({ page, request }) => {
    const response = await page.goto(`${localOrigin}${path}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path}$`));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index/);
    expect(await (await request.get(`${localOrigin}/sitemap.website.xml`)).text()).toContain(`${path}<`);
    expect(await (await request.get(`${localOrigin}/llms.txt`)).text()).toContain(path);
  });
}

test("hub features the front desk program and links to both program paths", async ({ page }) => {
  await page.goto(`${localOrigin}${HUB}`);
  const feature = page.locator('[data-rda-new-year-feature="front-office"]');
  await expect(feature).toBeVisible();
  await expect(feature).toContainText("$2,495");
  await expect(feature.getByRole("link", { name: "Request front desk details" })).toHaveAttribute(
    "href",
    `${FRONT_OFFICE}#quick-sign-up`,
  );
  await expect(page.locator('[data-rda-new-year-path="front-office"]')).toContainText("/ Receptionist Program");
  await expect(page.locator('[data-rda-new-year-path="dental-assisting"]')).toContainText("$2,500");
  await expect(page.locator("#quick-sign-up")).toHaveCount(1);
  await expect(page.getByRole("main")).not.toContainText(/guarantee[sd]? (a )?job|placement rate|every graduate/i);
});

test("front office new year page preselects the front office interest and states an inquiry", async ({ page }) => {
  await page.goto(`${localOrigin}${FRONT_OFFICE}`);
  await expect(page.locator('input[name="course_interest"]')).toHaveValue("Front Office Program");
  await expect(page.getByRole("main")).toContainText("$2,495");
  await expect(page.getByRole("main")).toContainText("does not guarantee employment");
  await expect(page.locator("#quick-sign-up")).toHaveCount(1);
});
