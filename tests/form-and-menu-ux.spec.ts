import { expect, test, type Page } from "@playwright/test";

import { caretAfterFormat, formatPhoneInput } from "@/components/academy/form-kit";

import { blockOpenAIAdsPixelNetwork } from "./support/qa-helpers";

test.beforeEach(async ({ context }) => {
  await blockOpenAIAdsPixelNetwork(context);
});

function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("caret stays beside the edited digit when a phone number is reformatted", () => {
  const edit = (raw: string, caret: number | null) => caretAfterFormat(raw, caret, formatPhoneInput(raw));

  expect(edit("9168", 4)).toBe("(916) 8".length);
  expect(edit("(96) 888-9821", 2)).toBe(2);
  expect(edit("(956) 888-9821", 3)).toBe(3);
  expect(edit("(916) 888-9821", null)).toBe("(916) 888-9821".length);
  expect(edit("(916) 888-9821", 0)).toBe(1);
});

test("lead form fields validate without script errors and keep mid-number phone edits", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = collectPageErrors(page);
  await page.goto("/contact");
  const form = page.locator("[data-rda-signup-form='true']");
  const phone = form.locator("input[type='tel']");

  await phone.click();
  await phone.pressSequentially("9168889821");
  await expect(phone).toHaveValue("(916) 888-9821");
  await phone.evaluate((element: HTMLInputElement) => element.setSelectionRange(3, 3));
  await page.keyboard.press("Backspace");
  await page.keyboard.type("5");
  await expect(phone).toHaveValue("(956) 888-9821");

  const email = form.locator("input[type='email']");
  await email.fill("not-an-email");
  await email.blur();
  await expect(form.getByText("That email doesn't look quite right")).toBeVisible();
  await email.fill("student@example.com");
  await expect(form.getByText("That email doesn't look quite right")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the phone menu keeps a full-size close button in reach while it scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/contact");
  await page.locator(".ac-menu-button").click();
  const menu = page.locator("[data-rda-mobile-menu='true']");
  const close = menu.getByRole("button", { name: "Close Site Navigation" });

  await expect(close).toBeInViewport();
  await menu.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect(close).toBeInViewport({ ratio: 1 });
  const box = await close.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await close.click();
  await expect(menu).toBeHidden();
});

test("the Courses menu survives hover-then-click and fits a short laptop window", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/contact");
  const trigger = page.locator(".rda-desktop-nav").getByRole("button", { name: "Courses" });

  await trigger.hover();
  await expect(trigger).toHaveAttribute("data-state", "open");
  await page.mouse.down();
  await page.mouse.up();
  await expect(trigger).toHaveAttribute("data-state", "open");

  const viewport = page.locator(".ac-nav-viewport");
  await expect
    .poll(() => viewport.evaluate((element) => element.getBoundingClientRect().bottom <= window.innerHeight))
    .toBe(true);
  const last = viewport.getByRole("link", { name: "DA to RDA career journey" });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();

  await page.waitForTimeout(700);
  await trigger.click();
  await expect(trigger).toHaveAttribute("data-state", "closed");
});

test("phone photo mosaic has no empty cell beside the tall clip", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const filled = await page.locator(".ac-bento").evaluate((grid) => {
    const gap = parseFloat(getComputedStyle(grid).rowGap);
    const box = grid.getBoundingClientRect();
    const area = [...grid.children].reduce((sum, child) => {
      const rect = child.getBoundingClientRect();
      return sum + (rect.width + gap) * (rect.height + gap);
    }, 0);
    return area / ((box.width + gap) * (box.height + gap));
  });
  expect(filled).toBeGreaterThan(0.99);
});
