import { expect, test } from "@playwright/test";

import { suppressSitePromo } from "./support/qa-helpers";

test.beforeEach(async ({ context }) => {
  await suppressSitePromo(context);
});

const academyRoutes = ["/", "/photos", "/meet-the-instructors", "/instagram"] as const;

for (const width of [390, 1280]) {
  test(`academy media loads and preserves full photo framing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of academyRoutes) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      const images = page.locator("[data-rda-academy-media] img");
      for (const image of await images.all()) {
        if (!(await image.isVisible())) continue;
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0))
          .toBe(true);
        await expect(image).toHaveCSS("object-fit", "contain");
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
  });
}

test("all five curated reels decode, seek, and load captions without Instagram requests", async ({ page }) => {
  const remoteMediaRequests: string[] = [];
  page.on("request", (request) => {
    if (/cdninstagram|fbcdn|instagram\.com/.test(request.url())) remoteMediaRequests.push(request.url());
  });
  await page.goto("/photos", { waitUntil: "domcontentloaded" });
  const videos = page.locator('[data-rda-academy-media="academy-training-videos"] video');
  await expect(videos).toHaveCount(5);
  for (const video of await videos.all()) {
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).toHaveAttribute("controls", "");
    await expect(video).not.toHaveAttribute("autoplay", "");
    const poster = await video.getAttribute("poster");
    expect(poster).toBeTruthy();
    expect((await page.request.get(poster!)).ok()).toBe(true);
    const track = video.locator('track[kind="captions"]');
    expect((await page.request.get((await track.getAttribute("src"))!)).ok()).toBe(true);
    await video.scrollIntoViewIfNeeded();
    await video.evaluate(async (node: HTMLVideoElement) => {
      node.muted = true;
      await node.play();
    });
    await expect.poll(() => video.evaluate((node: HTMLVideoElement) => node.currentTime)).toBeGreaterThan(0);
    const duration = await video.evaluate((node: HTMLVideoElement) => node.duration);
    expect(duration).toBeGreaterThan(5);
    await video.evaluate((node: HTMLVideoElement) => {
      node.currentTime = node.duration / 2;
    });
    await expect.poll(() => video.evaluate((node: HTMLVideoElement) => !node.seeking && node.readyState >= 2)).toBe(true);
    await expect.poll(() => track.evaluate((node: HTMLTrackElement) => node.readyState)).toBe(2);
    expect(await track.evaluate((node: HTMLTrackElement) => node.track.cues?.length ?? 0)).toBeGreaterThan(0);
    expect(await video.evaluate((node: HTMLVideoElement) => node.error)).toBeNull();
    await video.evaluate((node: HTMLVideoElement) => node.pause());
  }
  expect(remoteMediaRequests).toEqual([]);
});

test("Instagram refresh keeps historical posts and new media source links", async ({ page }) => {
  await page.goto("/instagram");
  await expect(page.locator('[data-rda-social-post-card="instagram"]')).toHaveCount(18);
  await expect(page.locator('[data-rda-social-post-card="instagram"]').first()).toHaveAttribute(
    "data-rda-social-post-url",
    /DdusCGsR_Ar/,
  );
  const firstPhoto = page.locator('[data-rda-social-post-card="instagram"] img:not([data-rda-social-brand-logo])').first();
  await expect(firstPhoto).toHaveCSS("object-fit", "contain");
  await expect(page.locator('a[href*="DdS81OOBwxd"]')).toHaveCount(0);
});

test("phone visitors can reach every training clip in a compact swipe rail", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/photos", { waitUntil: "domcontentloaded" });
  const rail = page.locator('[data-rda-academy-media="academy-training-videos"] .ac-media-grid');
  await rail.scrollIntoViewIfNeeded();
  expect(await rail.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
  await rail.evaluate((node) => { node.scrollLeft = node.scrollWidth; });
  const last = rail.locator("article").last();
  await expect.poll(async () => {
    const box = await last.boundingBox();
    return box ? box.x >= 0 && box.x + box.width <= 391 : false;
  }).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});
