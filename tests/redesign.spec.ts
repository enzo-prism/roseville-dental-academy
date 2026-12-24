import { expect, test, type Page } from "@playwright/test";

import {
  HOW_HEARD_FIELD,
  HOW_HEARD_OPTIONS,
  HOW_HEARD_OTHER_FIELD,
} from "@/lib/how-heard";
import { googleReviewsAggregate } from "@/lib/site-data";
import { localOrigin, suppressSeasonalTheme, suppressSitePromo } from "./support/qa-helpers";

// Behavior contracts for the October 2026 "Chairside" redesign: the
// "How did you hear about us?" question on every lead form, its payload and
// analytics boundaries, light/dark theming, the /reviews page, motion safety,
// and responsive overflow in both themes.

async function gotoSettled(page: Page, path: string) {
  await suppressSitePromo(page.context());
  await page.goto(`${localOrigin}${path}`, { timeout: 120_000, waitUntil: "domcontentloaded" });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(1_200);
}

async function captureAnalytics(page: Page) {
  await page.addInitScript(() => {
    const analyticsWindow = window as Window & {
      __rdaTestGtagEvents?: unknown[][];
      __rdaTestMetaEvents?: unknown[][];
      __rdaTestVercelEvents?: unknown[][];
      fbq?: (...args: unknown[]) => void;
      gtag?: (...args: unknown[]) => void;
    };

    analyticsWindow.__rdaTestGtagEvents = [];
    analyticsWindow.__rdaTestMetaEvents = [];
    analyticsWindow.__rdaTestVercelEvents = [];
    analyticsWindow.gtag = (...args: unknown[]) => {
      analyticsWindow.__rdaTestGtagEvents?.push(args);
    };
    analyticsWindow.fbq = (...args: unknown[]) => {
      analyticsWindow.__rdaTestMetaEvents?.push(args);
    };
    const captureVercelEvent = (...args: unknown[]) => {
      analyticsWindow.__rdaTestVercelEvents?.push(args);
    };

    Object.defineProperty(window, "va", {
      configurable: true,
      get: () => captureVercelEvent,
      set: () => undefined,
    });
  });
}

async function mockLeadEndpoints(page: Page) {
  const bodies: string[] = [];

  await page.route("https://formspree.io/f/**", async (route) => {
    bodies.push(route.request().postData() ?? "");
    await route.fulfill({ body: JSON.stringify({ ok: true }), contentType: "application/json", status: 200 });
  });
  await page.route("**/api/attribution/receipt-token", (route) =>
    route.fulfill({ body: JSON.stringify({ token: "" }), contentType: "application/json", status: 201 }),
  );
  await page.route("**/api/attribution/receipt", (route) =>
    route.fulfill({ body: "{}", contentType: "application/json", status: 202 }),
  );

  return bodies;
}

test.describe("redesign contracts", () => {
  test.beforeEach(async ({ context }) => {
    await suppressSeasonalTheme(context);
  });

  test("every public lead form asks how the visitor heard about us", async ({ page }) => {
    const forms = [
      { path: "/", selector: 'form[data-rda-signup-form="true"]' },
      { path: "/contact", selector: 'form[data-rda-contact-form="true"]' },
      { path: "/dental-assisting-program", selector: 'form[data-rda-signup-form="true"]' },
      { path: "/lp/dental-assisting-enroll", selector: 'form[data-rda-landing-form="true"]' },
      { path: "/lp/coronal-sealants-renewal", selector: 'form[data-rda-landing-form="true"]' },
    ];

    await page.setViewportSize({ height: 900, width: 1280 });

    for (const entry of forms) {
      await gotoSettled(page, entry.path);
      const form = page.locator(entry.selector).first();
      const radios = form.locator(`input[type="radio"][name="${HOW_HEARD_FIELD}"]`);

      await expect(radios, `${entry.path} how-heard options`).toHaveCount(HOW_HEARD_OPTIONS.length);
      await expect(radios.first()).toHaveAttribute("required", "");
      expect(await radios.evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value))).toEqual(
        HOW_HEARD_OPTIONS.map((option) => option.value),
      );
      for (const option of HOW_HEARD_OPTIONS) {
        await expect(form.locator(".ac-pill", { hasText: option.label })).toBeVisible();
      }
      // The visible answer never replaces the hidden attribution stamp.
      await expect(form.locator('input[name="how-heard"]')).toHaveValue("website");
      await expect(form.locator(`[name="${HOW_HEARD_OTHER_FIELD}"]`)).toHaveCount(0);
    }
  });

  test("choosing Other reveals a required free-text field that is removed on switch", async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1280 });
    await gotoSettled(page, "/");
    const form = page.locator('form[data-rda-signup-form="true"]');
    const other = form.locator(`[name="${HOW_HEARD_OTHER_FIELD}"]`);

    await form.locator(".ac-pill", { hasText: "Other" }).click();
    await expect(other).toBeVisible();
    await expect(other).toBeFocused();
    await expect(other).toHaveAttribute("required", "");
    await expect(other).toHaveAttribute("maxlength", "120");

    await form.locator(".ac-pill", { hasText: "Google search" }).click();
    await expect(other).toHaveCount(0);
  });

  test("signup submit sends the answer to Formspree and only the category to analytics", async ({ page }) => {
    await captureAnalytics(page);
    const bodies = await mockLeadEndpoints(page);

    await page.setViewportSize({ height: 900, width: 1280 });
    await gotoSettled(page, "/");
    const form = page.locator('form[data-rda-signup-form="true"]');

    await form.locator(".ac-tile", { hasText: "BLS / CPR" }).click();
    await form.locator('input[name="Name"]').fill("Test Student");
    await form.locator('input[name="_replyto"]').fill("student@example.com");
    await form.locator('input[name="Phone"]').fill("9165550123");
    await expect(form.locator('input[name="Phone"]')).toHaveValue("(916) 555-0123");
    await form.locator(".ac-pill", { hasText: "Other" }).click();
    await form.locator(`[name="${HOW_HEARD_OTHER_FIELD}"]`).fill("Saw a flyer at the library");
    await expect(form.locator(".ac-progress")).toHaveAttribute("data-complete", "true");
    await form.getByRole("button", { name: /Request next steps/ }).click();

    await expect(page.locator('[data-rda-lead-form-success="true"]')).toBeVisible({ timeout: 15_000 });
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toContain(`name="${HOW_HEARD_FIELD}"`);
    expect(bodies[0]).toContain("Other");
    expect(bodies[0]).toContain(`name="${HOW_HEARD_OTHER_FIELD}"`);
    expect(bodies[0]).toContain("Saw a flyer at the library");
    expect(bodies[0]).toContain('name="Interested classes[]"');
    expect(bodies[0]).toContain("BLS / CPR");

    const tracked = JSON.stringify(
      await page.evaluate(() => {
        const analyticsWindow = window as Window & {
          __rdaTestGtagEvents?: unknown[][];
          __rdaTestMetaEvents?: unknown[][];
          __rdaTestVercelEvents?: unknown[][];
        };
        return [analyticsWindow.__rdaTestGtagEvents, analyticsWindow.__rdaTestMetaEvents, analyticsWindow.__rdaTestVercelEvents];
      }),
    );

    expect(tracked).toContain("generate_lead");
    expect(tracked).toContain('"self_reported_source":"other"');
    for (const secret of ["Saw a flyer", "student@example.com", "555-0123", "Test Student"]) {
      expect(tracked).not.toContain(secret);
    }
  });

  test("submitting without an answer is blocked with inline errors", async ({ page }) => {
    const bodies = await mockLeadEndpoints(page);

    await page.setViewportSize({ height: 900, width: 1280 });
    await gotoSettled(page, "/contact");
    const form = page.locator('form[data-rda-contact-form="true"]');

    await form.locator('input[name="name"]').fill("Test Student");
    await form.locator('input[name="_replyto"]').fill("not-an-email");
    await form.locator('textarea[name="message"]').fill("Hello");
    await form.getByRole("button", { name: /^Send/ }).click();

    await expect(form.getByText("Please tell us how you heard about us.")).toBeVisible();
    await expect(form.getByText(/email doesn't look quite right/)).toBeVisible();
    await expect(form.locator('input[name="_replyto"]')).toHaveAttribute("aria-invalid", "true");
    expect(bodies).toHaveLength(0);
  });

  test("theme follows the system and the toggle persists a choice", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark", viewport: { height: 900, width: 1280 } });
    await suppressSeasonalTheme(context);
    const page = await context.newPage();

    await gotoSettled(page, "/");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe("rgb(10, 17, 24)");

    const toggle = page.locator('header [data-rda-theme-toggle="true"]').first();
    await expect(toggle).toHaveAttribute("aria-label", "Switch to light mode");
    await toggle.click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await expect(page.locator('header [data-rda-theme-toggle="true"]').first()).toHaveAttribute(
      "aria-label",
      "Switch to dark mode",
    );
    await context.close();
  });

  test("reviews page shows the aggregate and filters the wall", async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1280 });
    await suppressSitePromo(page.context());
    const response = await page.goto(`${localOrigin}/reviews`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await page.waitForLoadState("load").catch(() => undefined);

    await expect(page).toHaveTitle("Student Reviews | Roseville Dental Academy");
    await expect(page.locator("h1")).toContainText("Hear it from the");
    await expect(page.getByText(`${googleReviewsAggregate.reviewCount} Google reviews`).first()).toBeVisible();

    const wall = page.locator('[data-rda-review-wall="true"]');
    const cards = wall.locator(".ac-wall-card");
    await expect(cards).toHaveCount(18);
    const xrays = wall.getByRole("button", { name: "X-rays" });
    // Retry until hydration has attached the filter handlers.
    await expect(async () => {
      if ((await xrays.getAttribute("aria-pressed")) !== "true") await xrays.click();
      await expect(xrays).toHaveAttribute("aria-pressed", "true", { timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
    const xrayCount = await cards.count();
    expect(xrayCount).toBeGreaterThan(0);
    expect(xrayCount).toBeLessThan(18);
    for (const text of await cards.allInnerTexts()) {
      expect(text).toMatch(/x-?ray|radiograph/i);
    }

    await wall.getByRole("button", { name: "All", exact: true }).click();
    await wall.getByRole("searchbox", { name: "Search reviews" }).fill("Sandra");
    await expect(cards.first()).toContainText("Sandra");
  });

  test("courses mega menu lists every course with its price", async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1440 });
    await gotoSettled(page, "/");
    await page.locator(".rda-desktop-nav").getByRole("button", { name: "Courses" }).click();
    const menu = page.locator('[data-rda-courses-menu="true"]');

    await expect(menu).toBeVisible();
    for (const [label, price] of [
      ["Dental Assisting Program", "$2,500"],
      ["BLS/CPR", "$85"],
      ["Infection Control", "$395"],
      ["Radiation Safety", "$695"],
      ["Coronal Polish", "$500"],
      ["Sealants", "$550"],
      ["Dental Front Desk / Receptionist", "$2,495"],
    ]) {
      await expect(menu).toContainText(label);
      await expect(menu).toContainText(price);
    }
  });

  test("reduced motion shows every reveal and pauses the hero", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { height: 900, width: 1280 } });
    await suppressSeasonalTheme(context);
    const page = await context.newPage();

    await gotoSettled(page, "/");
    const hidden = await page.evaluate(
      () => Array.from(document.querySelectorAll("[data-reveal]")).filter((element) => getComputedStyle(element).opacity !== "1").length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator("html")).not.toHaveClass(/rda-motion/);
    await expect(page.getByRole("button", { name: "Play slideshow" })).toBeVisible();
    await context.close();
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`no horizontal overflow on key routes (${scheme})`, async ({ browser }) => {
      test.setTimeout(600_000);
      const context = await browser.newContext({ colorScheme: scheme });
      await suppressSeasonalTheme(context);
      const page = await context.newPage();

      for (const width of [320, 768, 1440]) {
        await page.setViewportSize({ height: 900, width });

        for (const path of ["/", "/reviews", "/meet-the-instructors", "/photos", "/sealants"]) {
          await gotoSettled(page, path);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(overflow, `${path} at ${width}px (${scheme})`).toBeLessThanOrEqual(1);
        }
      }

      await context.close();
    });
  }
});

test.describe("Responsive course discovery", () => {
  test("course filters narrow the calendar and clear without changing availability", async ({ page }) => {
    await gotoSettled(page, "/");
    const calendar = page.locator("#schedule");
    const picker = calendar.getByRole("combobox", { name: "Filter dates by course" });
    const entries = calendar.locator(".ac-schedule-course");
    const snapshot = () => entries.evaluateAll(items => items.map(el => [el.textContent, el.getAttribute("data-status")]));
    const before = await snapshot();
    if (!before.length) {
      await expect(calendar).toContainText("Ask admissions for upcoming dates.");
      return;
    }
    const first = await picker.locator("option").nth(1).innerText();
    await picker.selectOption({ label: first });
    expect(await snapshot()).toEqual(before.filter(([text]) => text === first || text === first + "Full"));
    await picker.selectOption("");
    expect(await snapshot()).toEqual(before);
  });

  test("course choice is editable and never leaves an empty collapsed group", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoSettled(page, "/dental-assisting-program#quick-sign-up");
    const form = page.locator("[data-rda-signup-form]");
    const selected = form.locator(".ac-tile[data-selected]");
    await expect(selected).toHaveCount(1);
    await expect(selected).toContainText("Dental Assisting Program");
    await expect(form.getByLabel("Full name")).toBeInViewport();
    await expect(page.locator(".rda-whatsapp-fab")).toBeHidden();
    await expect(page.locator(".ac-signup-alt [data-rda-whatsapp]")).toBeVisible();
    await form.getByRole("button", { name: "Change or add courses" }).click();
    const second = form.locator(".ac-tile", { hasText: "Infection Control" });
    await second.click();
    await form.getByRole("button", { name: "Show selected courses" }).click();
    await expect(form.locator(".ac-tile:visible")).toHaveCount(2);
    await expect(form.locator('[name="course_interest"]')).toHaveValue("Dental Assisting Program, Infection Control");
    await second.click();
    await selected.click();
    await expect(form.locator(".ac-tile:visible")).toHaveCount(9);
    await expect(form.locator('[name="course_interest"]')).toHaveValue("");
  });

  test("photo keys, pause controls and card rail buttons work without dragging", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await gotoSettled(page, "/");
    const stage = page.locator("[data-rda-active-slide]");
    const first = page.locator('[data-rda-home-hero-control="0"]');
    await first.click();
    await first.press("ArrowLeft");
    await expect(stage).toHaveAttribute("data-rda-active-slide", "2");
    await first.press("ArrowRight");
    await expect(stage).toHaveAttribute("data-rda-active-slide", "0");
    await expect(page.getByRole("button", { name: "Play slideshow" })).toBeVisible();
    await page.getByRole("button", { name: "Pause skills ticker" }).click();
    await expect(page.locator(".ac-ticker-track").first()).toHaveCSS("animation-play-state", "paused");
    const next = page.getByRole("button", { name: "Next courses" });
    await next.click();
    await expect.poll(() => page.locator(".ac-course-grid").evaluate(el => el.scrollLeft)).toBeGreaterThan(100);
    await expect(page.getByRole("button", { name: "Previous courses" })).toBeEnabled();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.getByRole("button", { name: "Play skills ticker" })).toBeHidden();
    await expect(page.locator("html")).not.toHaveClass(/rda-motion/);
  });

  test("floating chat clears the gallery, program facts and inquiry action", async ({ page }) => {
    await gotoSettled(page, "/?season=christmas");
    for (const [width, height] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915], [430, 932], [768, 740], [1024, 768], [1280, 800]]) {
      await page.setViewportSize({ width, height });
      const collisions = await page.evaluate(() => {
        const fab = document.querySelector(".rda-whatsapp-fab")!.getBoundingClientRect();
        return Array.from(document.querySelectorAll(".ac-program-facts dd, .ac-hero .ac-btn-primary, .ac-hero-controls button"))
          .filter(node => {
            const box = node.getBoundingClientRect();
            return box.right > fab.left && box.left < fab.right && box.top < fab.bottom && box.bottom > fab.top;
          }).map(node => node.getAttribute("aria-label") ?? node.textContent);
      });
      expect(collisions, `${width}×${height}`).toEqual([]);
    }
    await page.setViewportSize({ width: 320, height: 568 });
    await gotoSettled(page, "/infection-control?season=christmas");
    const facts = page.locator(".ac-course-facts");
    const chat = page.locator(".rda-whatsapp-fab");
    await expect(facts).toBeVisible();
    await expect(chat).toBeVisible();
    const box = (await facts.boundingBox())!;
    expect(box.x + box.width).toBeLessThan((await chat.boundingBox())!.x);
  });
});

test.describe("layout consistency across page families", () => {
  test("social pages show every post uncropped and fill the page width", async ({ page }) => {
    for (const path of ["/facebook", "/tiktok", "/instagram"]) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await gotoSettled(page, path);
      const heroPhoto = await page.locator(".ac-page-hero-aside .ac-photo").boundingBox();
      expect(heroPhoto?.height ?? 0, `${path} hero photo`).toBeGreaterThan(200);
      const grid = page.locator(".ac-social-masonry").first();
      const container = (await grid.boundingBox())!;
      const cards = await grid.locator(":scope > [data-rda-social-post-card]").evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().right),
      );
      expect(Math.abs(Math.max(...cards) - (container.x + container.width)), `${path} width`).toBeLessThan(2);

      const cropped = await grid.locator('[data-rda-social-local-media="image"]').evaluateAll(async (frames) => {
        const issues: string[] = [];
        for (const frame of frames) {
          const image = frame.querySelector("img")!;
          image.loading = "eager";
          await image.decode().catch(() => undefined);
          const box = frame.getBoundingClientRect();
          const ratio = image.naturalWidth / image.naturalHeight;
          if (box.height && Math.abs(box.width / box.height - ratio) > 0.03) issues.push(image.alt);
        }
        return issues;
      });
      expect(cropped, `${path} cropped images`).toEqual([]);
    }
  });

  test("social video covers are not black frames", async ({ page }) => {
    for (const path of ["/facebook", "/tiktok"]) {
      await gotoSettled(page, path);
      const dark = await page.locator(".rda-social-video").evaluateAll(async (videos) => {
        const issues: string[] = [];
        for (const video of videos as HTMLVideoElement[]) {
          const image = new Image();
          image.src = video.poster;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 16;
          const context = canvas.getContext("2d")!;
          context.drawImage(image, 0, 0, 16, 16);
          const data = context.getImageData(0, 0, 16, 16).data;
          let total = 0;
          for (let index = 0; index < data.length; index += 4) total += data[index] + data[index + 1] + data[index + 2];
          if (total / (16 * 16 * 3) < 12) issues.push(video.poster);
        }
        return issues;
      });
      expect(dark, path).toEqual([]);
    }
  });

  test("the TikTok mark stays visible on dark surfaces", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoSettled(page, "/facebook");
    await expect(page.locator("html")).toHaveClass(/dark/);
    const marks = page.locator('main svg[data-rda-social-brand-logo="tiktok"]');
    await expect(marks.first()).toHaveCSS("background-color", "rgb(255, 255, 255)");
  });

  test("tablet grids never strand one card on its own row", async ({ page }) => {
    for (const width of [820, 1024]) {
      await page.setViewportSize({ width, height: 1000 });
      await gotoSettled(page, "/");
      const rows = await page.locator(".ac-team-grid > *").evaluateAll((nodes) => {
        const counts: Record<number, number> = {};
        for (const node of nodes) {
          const top = Math.round(node.getBoundingClientRect().top / 40);
          counts[top] = (counts[top] ?? 0) + 1;
        }
        return Object.values(counts);
      });
      expect(new Set(rows).size, `${width}px instructor rows ${rows}`).toBe(1);
    }
  });

  test("the paid lander shows its photo in the hero and every page uses pill buttons", async ({ page }) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await gotoSettled(page, "/lp/dental-assisting-enroll");
      const media = page.locator(".rda-ad-hero-media-paid");
      await expect(media).toBeVisible();
      expect((await media.boundingBox())!.height, `${width}px`).toBeGreaterThan(120);
    }
    await gotoSettled(page, "/resources");
    const radius = await page.locator('main [data-slot="button"]').first().evaluate((node) => {
      const box = node.getBoundingClientRect();
      return parseFloat(getComputedStyle(node).borderTopLeftRadius) >= box.height / 2;
    });
    expect(radius).toBe(true);
  });
});

test("account pages share the site's card, field and button styling in both themes", async ({ page }) => {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await gotoSettled(page, "/m/create-account");
    const card = page.locator(".rda-snapshot-content");
    expect((await card.boundingBox())!.width).toBeLessThanOrEqual(480);
    const button = page.locator('[data-ux="ButtonPrimary"]');
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(button).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.locator('input[name="beacon"]')).toBeHidden();
    const [heading, surface] = await Promise.all([
      card.getByRole("heading", { level: 1 }).evaluate((node) => getComputedStyle(node).color),
      card.evaluate((node) => getComputedStyle(node).backgroundColor),
    ]);
    expect(heading).not.toBe(surface);
    const covered = await card.locator('[data-ux="Section"], [data-ux="Page"]').evaluateAll((nodes) =>
      nodes.filter((node) => getComputedStyle(node).backgroundColor !== "rgba(0, 0, 0, 0)").length,
    );
    expect(covered, `${scheme} wrappers painting over the card`).toBe(0);
  }
});
