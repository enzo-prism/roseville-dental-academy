import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

import { adLandingPages, isPaidTrafficLanderSlug } from "@/lib/ad-landing-pages";
import type { PublishedCourseScheduleStatus } from "@/lib/published-course-schedule";
import { resourceArticles } from "@/lib/resource-articles";
import { siteContact } from "@/lib/site-data";
import { activeSitePromo, fallbackAnnouncement } from "@/lib/site-promo";
import { publishedPromoActive } from "./support/published-promo";
import { socialChannelPages } from "@/lib/social-channel-data";
import {
  aliasMappings,
  baselineDir,
  blockOpenAIAdsPixelNetwork,
  captureSnapshot,
  coreWarmRoutes,
  localOrigin,
  routeMappings,
  sanitizeLabel,
  snapshotRoutes,
  suppressSitePromo,
  writeJsonArtifact,
  writeSuiteSummary,
} from "./support/qa-helpers";

const smokeSummary: Array<Record<string, unknown>> = [];

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ context }) => {
  await blockOpenAIAdsPixelNetwork(context);
  await suppressSitePromo(context);
});

test("verify frozen snapshot inputs and required local resources", async ({ request }, testInfo) => {
  const warmedRoutes: Array<{ path: string; status: number }> = [];

  for (const route of routeMappings) {
    const response = await request.get(`${localOrigin}${route.localPath}`, {
      headers: {
        accept: "text/html,application/xhtml+xml",
      },
      timeout: 120_000,
    });

    warmedRoutes.push({ path: route.localPath, status: response.status() });
    expect(response.status(), `${route.localPath} warmup status drifted`).toBe(
      route.expectedStatus,
    );
  }

  for (const resourcePath of ["/sw.js", "/manifest.webmanifest"]) {
    const response = await request.get(`${localOrigin}${resourcePath}`, {
      timeout: 120_000,
    });

    expect(response.status(), `${resourcePath} should be available locally`).toBe(200);
  }

  for (const frozenRoute of snapshotRoutes) {
    const filePath = resolve(process.cwd(), frozenRoute.htmlPath);
    expect(existsSync(filePath), `${frozenRoute.route} snapshot HTML is missing`).toBeTruthy();
    expect(readFileSync(filePath, "utf8").length, `${frozenRoute.route} snapshot HTML should be populated`).toBeGreaterThan(
      0,
    );
    expect(existsSync(resolve(process.cwd(), frozenRoute.contentBaselinePath)), `${frozenRoute.route} content baseline is missing`).toBeTruthy();
  }

  for (const routePath of coreWarmRoutes) {
    const response = await request.get(`${localOrigin}${routePath}`, {
      headers: {
        accept: "text/html,application/xhtml+xml",
      },
      timeout: 120_000,
    });

    expect(response.status(), `${routePath} rerun after warmup failed`).toBeLessThan(500);
  }

  smokeSummary.push({
    baselineDir,
    frozenRouteCount: snapshotRoutes.length,
    warmedRoutes,
    type: "warmup",
  });

  writeJsonArtifact(testInfo, "warmup-summary.json", {
    baselineDir,
    frozenRouteCount: snapshotRoutes.length,
    warmedRoutes,
  });
});

test("SEO contracts use the serving host and safe structured data", async ({ page, request }) => {
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });

  const seo = await page.evaluate(() => {
    const parseJsonLd = (id: string) => {
      const source = document.getElementById(id)?.textContent;
      return source ? JSON.parse(source) : null;
    };

    return {
      canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? "",
      courseList: parseJsonLd("rda-ld-course-list"),
      organization: parseJsonLd("rda-ld-organization"),
    };
  });

  expect(seo.canonical).toBe("https://www.rosevilledentalacademy.com/");
  expect(seo.organization).not.toHaveProperty("aggregateRating");
  expect(seo.organization).not.toHaveProperty("review");
  expect(seo.courseList?.["@type"]).toBe("ItemList");
  expect(seo.courseList?.itemListElement).toHaveLength(7);
  const courseItems = seo.courseList?.itemListElement ?? [];
  expect(courseItems.map((item: { position: number }) => item.position)).toEqual([
    1, 2, 3, 4, 5, 6, 7,
  ]);
  const courseUrls = courseItems.map((item: { url: string }) => item.url);
  expect(new Set(courseUrls).size).toBe(7);
  expect(courseItems.every((item: Record<string, unknown>) => !("item" in item))).toBeTruthy();
  expect(courseUrls).toEqual(
    expect.arrayContaining([
      "https://www.rosevilledentalacademy.com/dental-assisting-program",
      "https://www.rosevilledentalacademy.com/dental-front-desk-program",
      "https://www.rosevilledentalacademy.com/bls-cpr-1",
      "https://www.rosevilledentalacademy.com/infection-control",
      "https://www.rosevilledentalacademy.com/radiation-safety",
      "https://www.rosevilledentalacademy.com/coronal-polish",
      "https://www.rosevilledentalacademy.com/sealants",
    ]),
  );

  const robotsResponse = await request.get(`${localOrigin}/robots.txt`);
  const robotsText = await robotsResponse.text();
  const protectedPaths = [
    "/m/",
    "/resume-portal-dr/",
    "/resume-portal-dr-oms-only",
    "/g/api/",
    "/markup/",
  ];

  expect(robotsResponse.status()).toBe(200);
  expect(robotsText).toContain(
    "Sitemap: https://www.rosevilledentalacademy.com/sitemap.xml",
  );

  for (const agent of ["GPTBot", "ClaudeBot", "Google-Extended", "PerplexityBot"]) {
    const block = robotsText
      .split(/\n\n+/)
      .find((candidate) => candidate.includes(`User-agent: ${agent}`));
    expect(block, `${agent} should have an explicit robots group`).toBeTruthy();
    for (const path of protectedPaths) {
      expect(block).toContain(`Disallow: ${path}`);
    }
  }

  await page.goto(`${localOrigin}/dental-assisting-program`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });
  const courseSchema = await page.locator("#rda-ld-course-dental-assisting-program").textContent();
  const courseData = courseSchema ? JSON.parse(courseSchema) : null;
  expect(courseData?.["@type"]).toBe("Course");
  expect(courseData).not.toHaveProperty("aggregateRating");
  expect(courseData).not.toHaveProperty("review");
  if ("hasCourseInstance" in (courseData ?? {})) {
    expect(Array.isArray(courseData.hasCourseInstance)).toBe(true);
    expect(courseData.hasCourseInstance.length).toBeGreaterThan(0);
  }
  const courseFaqSchema = await page.locator("#rda-ld-faq-dental-assisting-program").textContent();
  const courseFaqData = courseFaqSchema ? JSON.parse(courseFaqSchema) : null;
  expect(courseFaqData?.["@type"]).toBe("FAQPage");
  expect((courseFaqData?.mainEntity ?? []).length).toBeGreaterThanOrEqual(4);

  const sitemapXml = await (await request.get(`${localOrigin}/sitemap.website.xml`)).text();
  expect(sitemapXml).toContain("<lastmod>");
  expect(sitemapXml).not.toContain("/instagram<");
  expect(sitemapXml).not.toContain("/facebook<");
  expect(sitemapXml).not.toContain("/tiktok<");

  const homeHtml = await (await request.get(`${localOrigin}/`)).text();
  expect(homeHtml).toContain('data-rda-ssr-nav="true"');
  expect(homeHtml).toContain('href="/dental-assisting-program"');
  expect(homeHtml).toContain('href="/radiation-safety"');
  expect(homeHtml).toContain('href="/resources"');

  await page.goto(`${localOrigin}/meet-the-instructors`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });
  const instructorsSchema = await page.locator("#rda-ld-instructors").textContent();
  const instructorsData = instructorsSchema ? JSON.parse(instructorsSchema) : null;
  expect(instructorsData?.["@type"]).toBe("ItemList");
  expect((instructorsData?.itemListElement ?? []).length).toBeGreaterThanOrEqual(4);
});

test("GA4 analytics tag and event tracking are configured", async ({ page }, testInfo) => {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "G-LKJFEYVM1Q";

  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(1_000);

  const result = await page.evaluate((expectedMeasurementId) => {
    const analyticsWindow = window as Window & {
      dataLayer?: unknown[];
      gtag?: unknown;
    };

    return {
      dataLayerReady: Array.isArray(analyticsWindow.dataLayer),
      gtagReady: typeof analyticsWindow.gtag === "function",
      hasBootstrapScript: Boolean(document.querySelector("#rda-google-analytics")),
      hasGtagScript: Boolean(
        document.querySelector(
          `script[src="https://www.googletagmanager.com/gtag/js?id=${expectedMeasurementId}"]`,
        ),
      ),
    };
  }, measurementId);
  const mismatches: string[] = [];

  if (!result.hasGtagScript) {
    mismatches.push("homepage is missing the GA4 gtag script");
  }

  if (!result.hasBootstrapScript) {
    mismatches.push("homepage is missing the React-owned analytics bootstrap");
  }

  if (!result.dataLayerReady || !result.gtagReady) {
    mismatches.push("homepage did not initialize the GA4 data layer");
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "ga4-analytics",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "ga4-analytics-summary.json", {
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("Vercel Analytics tag and custom event function are configured", async ({ page }, testInfo) => {
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(1_000);

  const result = await page.evaluate(() => {
    const analyticsWindow = window as Window & {
      va?: unknown;
      vam?: string;
    };

    return {
      hasNextAnalyticsScript: Boolean(
        document.querySelector('script[data-sdkn="@vercel/analytics/next"]'),
      ),
      mode: analyticsWindow.vam,
      vaReady: typeof analyticsWindow.va === "function",
    };
  });
  const mismatches: string[] = [];

  if (!result.hasNextAnalyticsScript) {
    mismatches.push("homepage is missing the Vercel Analytics Next.js script");
  }

  if (!result.vaReady) {
    mismatches.push("homepage did not initialize the Vercel Analytics event function");
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "vercel-analytics",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "vercel-analytics-summary.json", {
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("Hotjar analytics tag is configured", async ({ page }, testInfo) => {
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(1_000);

  const result = await page.evaluate(() => {
    const hotjarWindow = window as Window & {
      _hjSettings?: {
        hjid?: number;
        hjsv?: number;
      };
      hj?: unknown;
    };

    return {
      hasBootstrapScript: Boolean(document.querySelector("#rda-hotjar-analytics")),
      hasHotjarScript: Boolean(
        document.querySelector(
          'script[src="https://static.hotjar.com/c/hotjar-6703871.js?sv=6"]',
        ),
      ),
      hotjarReady: typeof hotjarWindow.hj === "function",
      siteId: hotjarWindow._hjSettings?.hjid,
      version: hotjarWindow._hjSettings?.hjsv,
    };
  });
  const mismatches: string[] = [];

  if (!result.hasBootstrapScript) {
    mismatches.push("homepage is missing the React-owned Hotjar bootstrap");
  }

  if (!result.hasHotjarScript) {
    mismatches.push("homepage is missing the Hotjar tracking script");
  }

  if (!result.hotjarReady || result.siteId !== 6703871 || result.version !== 6) {
    mismatches.push("homepage did not initialize Hotjar settings");
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "hotjar-analytics",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "hotjar-analytics-summary.json", {
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("Snapchat pixel is not mounted after channel discontinuation", async ({ page }, testInfo) => {
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(1_000);

  const result = await page.evaluate(() => {
    const snapWindow = window as Window & {
      snaptr?: unknown;
    };
    const bootstrapScript = document.querySelector<HTMLScriptElement>("#rda-snapchat-pixel");

    return {
      hasBootstrapScript: Boolean(bootstrapScript),
      hasSnapScript: Boolean(
        document.querySelector('script[src="https://sc-static.net/scevent.min.js"]'),
      ),
      snaptrReady: typeof snapWindow.snaptr === "function",
    };
  });
  const mismatches: string[] = [];

  if (result.hasBootstrapScript) {
    mismatches.push("homepage still mounts the Snapchat Pixel bootstrap");
  }

  if (result.hasSnapScript) {
    mismatches.push("homepage still loads the Snapchat Pixel tracking script");
  }

  if (result.snaptrReady) {
    mismatches.push("homepage still initializes the Snapchat snaptr function");
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "snapchat-pixel",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "snapchat-pixel-summary.json", {
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("Meta pixel tag is configured", async ({ page }, testInfo) => {
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(1_000);

  const result = await page.evaluate(() => {
    const metaWindow = window as Window & {
      fbq?: unknown;
    };
    const bootstrapScript = document.querySelector<HTMLScriptElement>("#rda-meta-pixel");

    return {
      fbqReady: typeof metaWindow.fbq === "function",
      hasBootstrapScript: Boolean(bootstrapScript),
      hasMetaScript: Boolean(
        document.querySelector('script[src="https://connect.facebook.net/en_US/fbevents.js"]'),
      ),
      hasPixelId: Boolean(bootstrapScript?.textContent?.includes("356932321507746")),
      hasPixelNoscript: Boolean(
        document.querySelector("noscript")?.innerHTML.includes("facebook.com/tr?id=356932321507746"),
      ),
    };
  });
  const mismatches: string[] = [];

  if (!result.hasBootstrapScript) {
    mismatches.push("homepage is missing the Meta Pixel bootstrap");
  }

  if (!result.hasPixelId) {
    mismatches.push("homepage Meta Pixel bootstrap has the wrong pixel ID");
  }

  if (!result.hasMetaScript) {
    mismatches.push("homepage is missing the Meta Pixel tracking script");
  }

  if (!result.fbqReady) {
    mismatches.push("homepage did not initialize the Meta fbq function");
  }

  if (!result.hasPixelNoscript) {
    mismatches.push("homepage is missing the Meta Pixel noscript fallback");
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "meta-pixel",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "meta-pixel-summary.json", {
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("ChatGPT Ads never loads the SDK in the parent form document", async ({ page }) => {
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  expect(await page.evaluate(() => typeof (window as Window & { oaiq?: unknown }).oaiq)).toBe("undefined");
  await expect(page.locator('script[data-rda-openai-ads-pixel-sdk="true"]')).toHaveCount(0);
});

for (const landingPage of adLandingPages) {
  test(`ad landing page ${landingPage.slug} is configured`, async ({
    page,
    request,
  }, testInfo) => {
    const response = await request.get(`${localOrigin}${landingPage.path}`, {
      headers: {
        accept: "text/html,application/xhtml+xml",
      },
      timeout: 120_000,
    });
    const html = await response.text();

    await page.goto(`${localOrigin}${landingPage.path}`, {
      timeout: 120_000,
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("load").catch(() => undefined);
    await page.waitForTimeout(1_000);

    const result = await page.evaluate(() => {
      const metaWindow = window as Window & {
        fbq?: unknown;
        oaiq?: unknown;
      };
      const form = document.querySelector<HTMLFormElement>(
        'form[data-rda-landing-form="true"]',
      );

      return {
        fbqReady: typeof metaWindow.fbq === "function",
        formAction: form?.getAttribute("action"),
        hasLandingForm: Boolean(form),
        hasMetaBootstrap: Boolean(document.querySelector("#rda-meta-pixel")),
        hasOpenAIAdsSdk: Boolean(
          document.querySelector('script[data-rda-openai-ads-pixel-sdk="true"]'),
        ),
        hiddenFields: {
          campaignIntent: form?.querySelector<HTMLInputElement>('input[name="campaign_intent"]')?.value,
          courseInterest: form?.querySelector<HTMLInputElement>('input[name="course_interest"]')?.value,
          formKey: form?.querySelector<HTMLInputElement>('input[name="form_key"]')?.value,
          dclid: Boolean(form?.querySelector<HTMLInputElement>('input[name="dclid"]')),
          fbclid: Boolean(form?.querySelector<HTMLInputElement>('input[name="fbclid"]')),
          gbraid: Boolean(form?.querySelector<HTMLInputElement>('input[name="gbraid"]')),
          gclid: Boolean(form?.querySelector<HTMLInputElement>('input[name="gclid"]')),
          landingPage: form?.querySelector<HTMLInputElement>('input[name="landing_page"]')?.value,
          msclkid: Boolean(form?.querySelector<HTMLInputElement>('input[name="msclkid"]')),
          pagePath: form?.querySelector<HTMLInputElement>('input[name="page_path"]')?.value,
          ttclid: Boolean(form?.querySelector<HTMLInputElement>('input[name="ttclid"]')),
          wbraid: Boolean(form?.querySelector<HTMLInputElement>('input[name="wbraid"]')),
          utmCampaign: Boolean(form?.querySelector<HTMLInputElement>('input[name="utm_campaign"]')),
          utmContent: Boolean(form?.querySelector<HTMLInputElement>('input[name="utm_content"]')),
          utmId: Boolean(form?.querySelector<HTMLInputElement>('input[name="utm_id"]')),
          utmMedium: Boolean(form?.querySelector<HTMLInputElement>('input[name="utm_medium"]')),
          utmSource: Boolean(form?.querySelector<HTMLInputElement>('input[name="utm_source"]')),
          utmSourcePlatform: Boolean(form?.querySelector<HTMLInputElement>('input[name="utm_source_platform"]')),
          utmTerm: Boolean(form?.querySelector<HTMLInputElement>('input[name="utm_term"]')),
          adId: Boolean(form?.querySelector<HTMLInputElement>('input[name="ad_id"]')),
          campaignId: Boolean(form?.querySelector<HTMLInputElement>('input[name="campaign_id"]')),
          howHeard: form?.querySelector<HTMLInputElement>('input[name="how-heard"]')?.value,
          leadSource: form?.querySelector<HTMLInputElement>('input[name="lead_source"]')?.value,
        },
        proofGalleryImageCount: document.querySelectorAll(
          'img[data-rda-course-gallery-image="true"]',
        ).length,
        proofReviewCount: document.querySelectorAll(
          '[data-rda-course-review="true"]',
        ).length,
        robots: document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content ?? "",
        oaiqReady: typeof metaWindow.oaiq === "function",
        submitText: form?.querySelector<HTMLButtonElement>('button[type="submit"]')?.textContent ?? "",
        title: document.title,
      };
    });
    const sitemapResponse = await request.get(`${localOrigin}/sitemap.website.xml`, {
      timeout: 120_000,
    });
    const sitemapXml = await sitemapResponse.text();
    const mismatches: string[] = [];

    if (response.status() !== 200) {
      mismatches.push(`${landingPage.path} status ${response.status()} !== 200`);
    }

    if (!result.title.includes("Roseville Dental Academy")) {
      mismatches.push(`${landingPage.path} title is missing the academy name`);
    }

    if (!result.robots.toLowerCase().includes("noindex")) {
      mismatches.push(`${landingPage.path} is missing noindex robots metadata`);
    }

    const expectedFormAction =
      landingPage.formspreeEndpoint ?? "https://formspree.io/f/xzdkgaeg";

    if (!result.hasLandingForm || result.formAction !== expectedFormAction) {
      mismatches.push(`${landingPage.path} landing form is not configured`);
    }

    if (result.hiddenFields.landingPage !== landingPage.slug) {
      mismatches.push(`${landingPage.path} hidden landing_page is wrong`);
    }

    if (result.hiddenFields.campaignIntent !== landingPage.campaignIntent) {
      mismatches.push(`${landingPage.path} hidden campaign_intent is wrong`);
    }

    if (result.hiddenFields.courseInterest !== landingPage.courseInterests.join(", ")) {
      mismatches.push(`${landingPage.path} hidden course_interest is wrong`);
    }

    if (result.hiddenFields.formKey !== (landingPage.formKey ?? siteContact.formspreeOps.formKey)) {
      mismatches.push(`${landingPage.path} hidden form_key is wrong`);
    }

    if (
      !result.hiddenFields.dclid ||
      !result.hiddenFields.fbclid ||
      !result.hiddenFields.gbraid ||
      !result.hiddenFields.gclid ||
      !result.hiddenFields.msclkid ||
      !result.hiddenFields.ttclid ||
      !result.hiddenFields.wbraid
    ) {
      mismatches.push(`${landingPage.path} ad click ID fields are missing`);
    }

    if (
      landingPage.reviews?.length &&
      result.proofReviewCount < Math.min(2, landingPage.reviews.length)
    ) {
      mismatches.push(`${landingPage.path} course reviews are missing`);
    }

    if (
      !isPaidTrafficLanderSlug(landingPage.slug) &&
      landingPage.gallery?.length &&
      result.proofGalleryImageCount < Math.min(2, landingPage.gallery.length)
    ) {
      mismatches.push(`${landingPage.path} course gallery images are missing`);
    }

    if (isPaidTrafficLanderSlug(landingPage.slug) && result.proofGalleryImageCount > 0) {
      mismatches.push(`${landingPage.path} paid lander should not load extra gallery JPEGs`);
    }

    if (
      result.hiddenFields.pagePath !== landingPage.path ||
      !result.hiddenFields.utmSource ||
      !result.hiddenFields.utmMedium ||
      !result.hiddenFields.utmCampaign ||
      !result.hiddenFields.utmId ||
      !result.hiddenFields.utmSourcePlatform ||
      !result.hiddenFields.utmTerm ||
      !result.hiddenFields.utmContent ||
      !result.hiddenFields.adId ||
      !result.hiddenFields.campaignId ||
      result.hiddenFields.howHeard !== "website" ||
      result.hiddenFields.leadSource !== "website"
    ) {
      mismatches.push(`${landingPage.path} attribution hidden fields are missing`);
    }

    let expectedSubmitText = landingPage.primaryCtaLabel;
    if (landingPage.slug === "dental-assisting-enroll") {
      const status = await request.get(`${localOrigin}/api/course-schedule-status`);
      expect(status.ok()).toBe(true);
      const publication: PublishedCourseScheduleStatus = await status.json();
      const hasOpenStart = publication.upcoming.some(
        (entry) => entry.courseId === "dental-assisting-program" && entry.status === "open",
      );
      expectedSubmitText = hasOpenStart ? "Get enrollment info" : "Ask about the next start";
    }
    if (result.submitText.trim() !== expectedSubmitText) {
      mismatches.push(`${landingPage.path} primary CTA is missing from the form`);
    }

    if (!result.hasMetaBootstrap || !result.fbqReady) {
      mismatches.push(`${landingPage.path} Meta Pixel is not available`);
    }

    if (result.hasOpenAIAdsSdk || result.oaiqReady) {
      mismatches.push(`${landingPage.path} must not run the OpenAI SDK in the form document`);
    }

    const hasEarlyMetaPageView = html.includes("fbq('track', 'PageView')") ||
      /fbq\('trackSingle',\s*"\d+",\s*'PageView'\)/u.test(html);
    if (
      !html.includes("window.location.search") ||
      !html.includes("googletagmanager.com/gtag/js") ||
      !hasEarlyMetaPageView
    ) {
      mismatches.push(`${landingPage.path} is missing early GA4 or Meta Pixel bootstrap`);
    }

    if (isPaidTrafficLanderSlug(landingPage.slug)) {
      if (html.includes("<elevenlabs-convai") || html.includes("@elevenlabs/convai-widget-embed")) {
        mismatches.push(`${landingPage.path} still includes the removed ElevenLabs widget`);
      }

      if (html.includes("data-rda-promo-banner") || html.includes("data-rda-contact-us")) {
        mismatches.push(`${landingPage.path} still has full site chrome`);
      }
    }

    if (sitemapXml.includes(landingPage.path)) {
      mismatches.push(`${landingPage.path} should not be present in sitemap.website.xml`);
    }

    smokeSummary.push({
      mismatches,
      route: landingPage.path,
      status: mismatches.length === 0 ? "passed" : "failed",
      type: "ad-landing-page",
    });

    if (mismatches.length > 0) {
      writeJsonArtifact(testInfo, `${landingPage.slug}-landing-summary.json`, {
        mismatches,
        result,
      });
    }

    expect(mismatches).toEqual([]);
  });
}

for (const route of routeMappings) {
  test(`smoke ${route.label} serves the expected draft output`, async ({ page }, testInfo) => {
    const snapshot = await captureSnapshot(page, `${localOrigin}${route.localPath}`, {
      viewport: { width: 1280, height: 900 },
    });

    const mismatches: string[] = [];

    if (snapshot.status !== route.expectedStatus) {
      mismatches.push(`status ${snapshot.status} !== ${route.expectedStatus}`);
    }

    if (snapshot.title !== route.expectedTitle) {
      mismatches.push(`title "${snapshot.title}" !== "${route.expectedTitle}"`);
    }

    if (!snapshot.bodyText.toLowerCase().includes(route.smokeText.toLowerCase())) {
      mismatches.push(`body text missing "${route.smokeText}"`);
    }

    if (snapshot.diagnostics.blockingResourceErrors.length > 0) {
      mismatches.push("required local resource errors detected");
    }

    if (route.auth) {
      if (snapshot.visibleButtons.length === 0) {
        mismatches.push("auth route did not expose a visible action button");
      }

      if (snapshot.visibleInputs.length === 0) {
        mismatches.push("auth route did not expose visible inputs");
      }
    }

    if (route.localPath === "/registration" && snapshot.ui.visiblePrimaryNavLabels.length > 0) {
      mismatches.push("plain 404 route rendered shared navigation");
    }

    if (mismatches.length > 0) {
      writeJsonArtifact(testInfo, `${sanitizeLabel(route.label)}-smoke.json`, {
        mismatches,
        route,
        snapshot,
      });
    }

    smokeSummary.push({
      label: route.label,
      mismatches,
      route: route.localPath,
      status: mismatches.length === 0 ? "passed" : "failed",
    });

    expect(mismatches, `${route.localPath} failed smoke validation`).toEqual([]);
  });
}

test("official social channel pages render follow paths", async ({ page }, testInfo) => {
  const results: Array<Record<string, unknown>> = [];
  const mismatches: string[] = [];
  const viewports = [
    { height: 900, label: "desktop", width: 1280 },
    { height: 844, label: "mobile", width: 390 },
  ] as const;

  for (const channel of socialChannelPages) {
    let desktopBodyText = "";
    let desktopTitle = "";
    const viewportResults: Array<Record<string, unknown>> = [];

    for (const viewport of viewports) {
      const snapshot = await captureSnapshot(page, `${localOrigin}${channel.path}`, {
        viewport: { height: viewport.height, width: viewport.width },
      });

      if (viewport.label === "desktop") {
        desktopBodyText = snapshot.bodyText;
        desktopTitle = snapshot.title;
      }

      if (snapshot.status !== 200) {
        mismatches.push(`${channel.path} ${viewport.label} returned ${snapshot.status}`);
      }

      if (snapshot.ui.overflowX > 0) {
        mismatches.push(`${channel.path} ${viewport.label} has horizontal overflow`);
      }

      if (snapshot.ui.aboveFoldPlaceholderImages.length > 0) {
        mismatches.push(`${channel.path} ${viewport.label} has above-fold placeholder images`);
      }

      const heroButtonContrasts = await page
        .locator(`main[data-rda-route="${channel.slug}"] section:first-of-type a[data-slot="button"]`)
        .evaluateAll((buttons) => {
          function parseRgb(value: string) {
            const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);

            if (!match) {
              return undefined;
            }

            return [Number(match[1]), Number(match[2]), Number(match[3])] as const;
          }

          function channelToLinear(value: number) {
            const normalized = value / 255;

            return normalized <= 0.03928
              ? normalized / 12.92
              : Math.pow((normalized + 0.055) / 1.055, 2.4);
          }

          function luminance(rgb: readonly [number, number, number]) {
            return (
              0.2126 * channelToLinear(rgb[0]) +
              0.7152 * channelToLinear(rgb[1]) +
              0.0722 * channelToLinear(rgb[2])
            );
          }

          function contrastRatio(
            foreground: readonly [number, number, number],
            background: readonly [number, number, number],
          ) {
            const lighter = Math.max(luminance(foreground), luminance(background));
            const darker = Math.min(luminance(foreground), luminance(background));

            return (lighter + 0.05) / (darker + 0.05);
          }

          return buttons.map((button) => {
            const styles = window.getComputedStyle(button);
            const color = parseRgb(styles.color);
            const backgroundColor = parseRgb(styles.backgroundColor);

            return {
              backgroundColor: styles.backgroundColor,
              color: styles.color,
              contrast:
                color && backgroundColor
                  ? Number(contrastRatio(color, backgroundColor).toFixed(2))
                  : 0,
              text: button.textContent?.replace(/\s+/g, " ").trim() || "",
            };
          });
        });

      for (const button of heroButtonContrasts) {
        if (button.contrast < 4.5) {
          mismatches.push(
            `${channel.path} ${viewport.label} hero button "${button.text}" contrast ${button.contrast}`,
          );
        }
      }

      viewportResults.push({
        heroButtonContrasts,
        overflowX: snapshot.ui.overflowX,
        status: snapshot.status,
        title: snapshot.title,
        viewport: viewport.label,
      });
    }

    const profileLinks = await page
      .locator(`main[data-rda-route="${channel.slug}"] a[href="${channel.profileHref}"]`)
      .evaluateAll((links) =>
        links.map((link) => ({
          rel: link.getAttribute("rel") || "",
          target: link.getAttribute("target") || "",
          text: link.textContent?.replace(/\s+/g, " ").trim() || "",
        })),
      );
    const internalCrossLinks = await page
      .locator(`main[data-rda-route="${channel.slug}"] a[href^="/"]`)
      .evaluateAll((links) =>
        links.map((link) => ({
          href: link.getAttribute("href") || "",
          text: link.textContent?.replace(/\s+/g, " ").trim() || "",
        })),
      );
    const officialBrandLogoCount = await page
      .locator(
        `main[data-rda-route="${channel.slug}"] [data-rda-social-brand-logo="${channel.slug}"]`,
      )
      .count();
    const postCards = await page
      .locator(`main[data-rda-route="${channel.slug}"] [data-rda-social-post-card="${channel.slug}"]`)
      .evaluateAll((cards) =>
        cards.map((card) => ({
          embedCount: card.querySelectorAll("[data-rda-social-official-embed]").length,
          externalLinkCount: card.querySelectorAll('a[href^="https://"][target="_blank"]').length,
          imageCount: card.querySelectorAll('[data-rda-social-local-media="image"] img').length,
          localMediaCount: card.querySelectorAll("[data-rda-social-local-media]").length,
          logoCount: card.querySelectorAll(
            `[data-rda-social-brand-logo="${card.getAttribute("data-rda-social-post-card")}"]`,
          ).length,
          videoCount: card.querySelectorAll(
            '[data-rda-social-local-media="video"] video[controls][preload="none"]',
          ).length,
          videoPosterCount: card.querySelectorAll(
            '[data-rda-social-local-media="video"] video[poster]',
          ).length,
          url: card.getAttribute("data-rda-social-post-url") || "",
        })),
      );
    const blockerCount = await page
      .locator(
        `main[data-rda-route="${channel.slug}"] [data-rda-social-import-blocker="${channel.slug}"]`,
      )
      .count();
    const thirdPartyEmbedScriptCount = await page
      .locator(
        [
          'script[src*="instagram.com/embed"]',
          'script[src*="tiktok.com/embed"]',
          'script[src*="connect.facebook.net"][src*="sdk.js"]',
        ].join(","),
      )
      .count();
    const expectedHost = {
      facebook: "facebook.com",
      instagram: "instagram.com",
      tiktok: "tiktok.com",
    }[channel.slug];

    if (desktopTitle !== channel.metaTitle) {
      mismatches.push(`${channel.path} title "${desktopTitle}" !== "${channel.metaTitle}"`);
    }

    if (!desktopBodyText.includes(`Follow Roseville Dental Academy on ${channel.platform}`)) {
      mismatches.push(`${channel.path} is missing the platform heading`);
    }

    if (!desktopBodyText.includes(channel.followLabel)) {
      mismatches.push(`${channel.path} is missing the follow call to action`);
    }

    if (profileLinks.length < 2) {
      mismatches.push(`${channel.path} should expose repeated official profile links`);
    }

    if (officialBrandLogoCount < (channel.scrapeStatus.status === "ready" ? 10 : 4)) {
      mismatches.push(
        `${channel.path} should render the official ${channel.platform} logo in its platform UI`,
      );
    }

    if (channel.scrapeStatus.status === "ready") {
      if (postCards.length < channel.scrapeStatus.requiredCount) {
        mismatches.push(
          `${channel.path} should render at least ${channel.scrapeStatus.requiredCount} imported post cards`,
        );
      }

      if (blockerCount > 0) {
        mismatches.push(`${channel.path} should not show an import blocker when posts are ready`);
      }

      if (thirdPartyEmbedScriptCount > 0) {
        mismatches.push(`${channel.path} should not load third-party social embed scripts`);
      }

      postCards.forEach((postCard, index) => {
        if (!postCard.url.startsWith("https://") || !postCard.url.includes(expectedHost)) {
          mismatches.push(`${channel.path} post ${index + 1} has an invalid external URL`);
        }

        if (postCard.logoCount < 1) {
          mismatches.push(`${channel.path} post ${index + 1} is missing its platform logo`);
        }

        if (postCard.embedCount > 0) {
          mismatches.push(`${channel.path} post ${index + 1} should use local media, not embeds`);
        }

        if (postCard.localMediaCount < 1) {
          mismatches.push(`${channel.path} post ${index + 1} is missing local media`);
        }

        if (postCard.videoCount > 0 && postCard.videoPosterCount < postCard.videoCount) {
          mismatches.push(`${channel.path} post ${index + 1} video is missing a poster`);
        }

        if (postCard.videoCount === 0 && postCard.imageCount === 0) {
          mismatches.push(`${channel.path} post ${index + 1} is missing playable media`);
        }

        if (postCard.externalLinkCount < 1) {
          mismatches.push(`${channel.path} post ${index + 1} is missing its source link`);
        }
      });
    } else {
      if (blockerCount !== 1) {
        mismatches.push(`${channel.path} should show a single public import blocker`);
      }

      if (postCards.length > 0) {
        mismatches.push(`${channel.path} should not render fabricated post cards while blocked`);
      }

      if (channel.scrapeStatus.foundCount >= channel.scrapeStatus.requiredCount) {
        mismatches.push(`${channel.path} blocker should only be used below the import threshold`);
      }
    }

    if (
      profileLinks.some(
        (link) => link.target !== "_blank" || !String(link.rel).includes("noreferrer"),
      )
    ) {
      mismatches.push(`${channel.path} profile links should open the official account safely`);
    }

    if (!internalCrossLinks.some((link) => link.href === "/#quick-sign-up")) {
      mismatches.push(`${channel.path} should keep a path back to class interest`);
    }

    results.push({
      internalCrossLinks,
      path: channel.path,
      profileLinks,
      officialBrandLogoCount,
      postCards,
      scrapeStatus: channel.scrapeStatus,
      title: desktopTitle,
      viewportResults,
    });
  }

  smokeSummary.push({
    mismatches,
    results,
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "official-social-pages",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "official-social-pages-summary.json", {
      mismatches,
      results,
    });
  }

  expect(mismatches).toEqual([]);
});

test("front office program is retired from public access and entry points", async ({ page, request }, testInfo) => {
  const retiredPath = "/front-office-program";
  const retiredResponse = await request.get(`${localOrigin}${retiredPath}`, {
    headers: {
      accept: "text/html,application/xhtml+xml",
    },
    timeout: 120_000,
  });
  const homeSnapshot = await captureSnapshot(page, `${localOrigin}/`, {
    viewport: { width: 1280, height: 900 },
  });
  const mismatches: string[] = [];

  if (retiredResponse.status() !== 404) {
    mismatches.push(`${retiredPath} returned ${retiredResponse.status()} instead of 404`);
  }

  if (homeSnapshot.bodyText.includes("Front Office Program")) {
    mismatches.push("homepage still shows Front Office Program copy");
  }

  if (homeSnapshot.visibleLinks.some((link) => link.href.includes(retiredPath))) {
    mismatches.push("homepage still links to the retired front office route");
  }

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "front-office-retirement-summary.json", {
      homeSnapshot,
      mismatches,
      retiredPath,
      retiredStatus: retiredResponse.status(),
    });
  }

  smokeSummary.push({
    mismatches,
    route: retiredPath,
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "retired-route",
  });

  expect(mismatches).toEqual([]);
});

test("mobile homepage menu opens and reveals live information links", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await suppressSitePromo(page.context());
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(2_000);

  await page.getByRole("button", { name: "Hamburger Site Navigation Icon" }).click();
  const mobileMenu = page.locator('[data-rda-mobile-menu="true"]');
  await expect(mobileMenu.getByRole("link", { name: "Home", exact: true })).toBeVisible();

  for (const label of [
    "Dental Assisting Program",
    "BLS/CPR",
    "Infection Control",
    "Radiation Safety",
    "Coronal Polish",
    "Sealants",
    "Instructors",
    "Reviews",
    "Photos",
    "FAQs",
    "Career Journey",
    "Student & Alumni Jobs",
    "Contact Us",
    "Ask About Classes",
  ]) {
    await expect(mobileMenu.getByRole("link", { name: label }).first()).toBeVisible();
  }

  await expect(mobileMenu.getByRole("link", { name: "Resume Portal DR/OMS only" })).toHaveAttribute(
    "href",
    "https://rosevilledental.godaddysites.com/m/login?r=%2Fresume-portal-dr%252Foms-only",
  );
  await expect(mobileMenu.locator("[data-rda-social-button]")).toHaveCount(3);
  await expect(mobileMenu.locator('[data-rda-theme-toggle="true"]')).toBeVisible();

  smokeSummary.push({
    route: "/",
    status: "passed",
    type: "mobile-nav",
  });

  writeJsonArtifact(testInfo, "mobile-nav-summary.json", {
    route: "/",
    status: "passed",
  });
});

test("contact us button replaces the shopping and profile utility icons", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForFunction(
    () => document.querySelectorAll('[data-rda-contact-us="true"]').length > 0,
    undefined,
    { timeout: 12_000 },
  );
  const visibleContactButton = page.locator('[data-rda-contact-us="true"]:visible').first();

  await expect(visibleContactButton).toBeVisible({ timeout: 12_000 });

  const visibleContactButtons = await page
    .locator('[data-rda-contact-us="true"]:visible')
    .count();
  const visibleCartIcons = await page.locator('a[aria-label="Shopping Cart Icon"]:visible').count();
  const visibleProfileIcons = await page
    .locator('a[data-aid="MEMBERSHIP_ICON_DESKTOP_RENDERED"]:visible')
    .count();

  await visibleContactButton.click();
  await page.waitForURL("**/contact", { timeout: 12_000 });

  const mismatches: string[] = [];

  if (visibleContactButtons === 0) {
    mismatches.push("Contact Us utility button was not visible");
  }

  if (visibleCartIcons > 0) {
    mismatches.push("shopping cart icon was still visible");
  }

  if (visibleProfileIcons > 0) {
    mismatches.push("profile icon was still visible");
  }

  if (!page.url().endsWith("/contact")) {
    mismatches.push("Contact Us button did not navigate to /contact");
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "contact-us-button",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "contact-us-button-summary.json", {
      mismatches,
      visibleCartIcons,
      visibleContactButtons,
      visibleProfileIcons,
    });
  }

  expect(mismatches).toEqual([]);
});

test("desktop navigation items render distinct matching icons", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await suppressSitePromo(page.context());
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);

  const nav = page.locator(".rda-desktop-nav");
  const moreButton = nav.getByRole("button", { name: "More" });
  const coursesButton = nav.getByRole("button", { name: "Courses" });

  await expect(moreButton).toBeVisible({ timeout: 12_000 });
  await expect(async () => {
    await coursesButton.click();
    await expect(page.locator('[data-rda-courses-menu="true"]')).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 12_000 });

  const readItems = (selector: string) =>
    page.evaluate((query) => Array.from(document.querySelectorAll(query)).map((item) => ({
      href: item.getAttribute("href") || "",
      icon: item.querySelector("[data-rda-nav-icon]")?.getAttribute("data-rda-nav-icon") || "",
      label: (item.querySelector(".ac-mega-item-title")?.textContent ?? item.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim(),
    })), selector);

  const courses = await readItems('[data-rda-courses-menu="true"] .ac-mega-item');
  await page.keyboard.press("Escape");
  await expect(async () => {
    await moreButton.click();
    await expect(page.locator('[data-rda-more-menu][data-open="true"]')).toBeVisible({ timeout: 1_500 });
  }).toPass({ timeout: 12_000 });
  const dropdown = await readItems(".rda-more-menu .rda-more-link");
  const topLevel = await readItems(
    ".rda-desktop-nav .rda-nav-row > li > .rda-nav-link, .ac-nav-actions .rda-contact-us-button",
  );
  const result = { courses, dropdown, topLevel };

  const expected = new Map([
    ["Home", "home"],
    ["Courses", "graduation-cap"],
    ["Instructors", "user-round-check"],
    ["Reviews", "message-square-heart"],
    ["Photos", "images"],
    ["Contact Us", "phone"],
    ["BLS/CPR", "heart-pulse"],
    ["Infection Control", "shield-check"],
    ["Radiation Safety", "radiation"],
    ["Coronal Polish", "sparkles"],
    ["Sealants", "badge-check"],
    ["Dental Front Desk / Receptionist", "headset"],
    ["FAQs", "circle-help"],
    ["Career Journey", "route"],
    ["Resources", "book-open-text"],
    ["Student & Alumni Jobs", "briefcase-business"],
    ["Resume Portal DR/OMS only", "file-user"],
  ]);
  const allItems = [...topLevel, ...courses, ...dropdown];
  const portalHref = "https://rosevilledental.godaddysites.com/m/login?r=%2Fresume-portal-dr%252Foms-only";
  const mismatches: string[] = [];

  for (const [label, icon] of expected) {
    const match = allItems.find((item) => item.label === label);

    if (!match) {
      mismatches.push(`missing nav item ${label}`);
    } else if (match.icon !== icon) {
      mismatches.push(`${label} expected ${icon} icon, found ${match.icon || "none"}`);
    }
  }

  const portalMatch = allItems.find((item) => item.label === "Resume Portal DR/OMS only");

  if (portalMatch?.href !== portalHref) {
    mismatches.push(
      `Resume Portal DR/OMS only expected external href ${portalHref}, found ${portalMatch?.href || "none"}`,
    );
  }

  const icons = allItems
    .filter((item) => expected.has(item.label))
    .map((item) => item.icon)
    .filter(Boolean);

  if (new Set(icons).size !== expected.size) {
    mismatches.push("desktop nav icons are not unique across the top-level, courses, and dropdown items");
  }

  smokeSummary.push({
    mismatches,
    result,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "desktop-nav-icons",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "desktop-nav-icons-summary.json", {
      expected: Array.from(expected.entries()),
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("social media links render as branded buttons", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });

  const mismatches: string[] = [];
  const socialFollowSection = page.locator('[data-rda-stable-widget="social-follow"]');
  const socialFollowCount = await socialFollowSection.count();
  const socialFollowText =
    socialFollowCount > 0 ? await socialFollowSection.first().innerText() : "";

  if (socialFollowCount !== 1) {
    mismatches.push(`expected 1 homepage social follow section, found ${socialFollowCount}`);
  }

  if (!/Follow Us on Social Media/i.test(socialFollowText)) {
    mismatches.push("homepage social section is missing the social media heading");
  }

  if (/Online Appointments|New services are coming soon/i.test(socialFollowText)) {
    mismatches.push("homepage social section still contains the old appointments placeholder copy");
  }

  const buttons = page.locator(".rda-social-buttons [data-rda-social-button]");
  const result = await buttons.evaluateAll((links) =>
    links.map((link) => ({
      href: link.getAttribute("href") || "",
      icon: link.getAttribute("data-rda-social-button") || "",
      label: link.textContent?.replace(/\s+/g, " ").trim() || "",
      logo: link.querySelector("[data-rda-social-brand-logo]")?.getAttribute("data-rda-social-brand-logo") || "",
      svgCount: link.querySelectorAll("svg").length,
      tagName: link.tagName.toLowerCase(),
    })),
  );
  const expected = [
    ["facebook", "Facebook", "https://www.facebook.com/557019148138561"],
    ["instagram", "Instagram", "https://www.instagram.com/rosevilledentalacademy"],
    ["tiktok", "TikTok", "https://www.tiktok.com/@rosevilledentalacademy"],
  ];
  const expectedLabels = new Set(expected.map(([, label]) => label));
  const profileButtons = result.filter(
    (entry) => expectedLabels.has(entry.label) && entry.logo === entry.icon,
  );

  // Homepage renders two sets: the social-follow section and the footer.
  // (The header copy lives in the mobile sheet and only mounts when opened.)
  if (profileButtons.length !== 6) {
    mismatches.push(
      `expected 6 profile social buttons across the social section and footer, found ${profileButtons.length}`,
    );
  }

  for (const [icon, label, href] of expected) {
    const matches = profileButtons.filter((entry) => entry.icon === icon && entry.label === label);
    const navMatch = await page
      .locator(`.rda-live-footer [data-rda-social-button="${icon}"]`)
      .first()
      .evaluate((link) => ({
        href: link.getAttribute("href") || "",
        rel: link.getAttribute("rel") || "",
        target: link.getAttribute("target") || "",
      }));

    if (matches.length !== 2) {
      mismatches.push(`expected 2 ${label} social buttons, found ${matches.length}`);
    }

    if (matches.some((entry) => entry.svgCount !== 1 || entry.tagName !== "a")) {
      mismatches.push(`${label} social buttons are missing their branded SVG link treatment`);
    }

    if (matches.some((entry) => entry.logo !== icon)) {
      mismatches.push(`${label} social buttons are not using the official ${label} logo asset`);
    }

    if (navMatch.href !== href || navMatch.target !== "_blank" || !navMatch.rel.includes("noreferrer")) {
      mismatches.push(`${label} footer social link is not wired to open the correct page in a new tab`);
    }
  }

  smokeSummary.push({
    mismatches,
    result,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "branded-social-buttons",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "branded-social-buttons-summary.json", {
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("homepage course cards use unique descriptive copy", async ({ page }, testInfo) => {
  const snapshot = await captureSnapshot(page, `${localOrigin}/`, {
    viewport: { width: 1280, height: 900 },
  });
  const badRefundCopy = "Due to limited space all sales are final and no refunds will be issued";
  const requiredCourseCopy = [
    "Upcoming Class Schedule",
    "Dates are penciled in and may change; admissions will confirm current availability.",
    "Initial or renewal BLS/CPR for healthcare providers",
    "Board-approved 8-hour Infection Control course for dental assistants",
    "32-hour Radiation Safety course",
    "12-hour Coronal Polish course",
    "16-hour Pit and Fissure Sealant course for eligible assistants and RDAs",
    "In 9 weeks (210 hours) you train for an entry-level dental assisting job",
  ];
  const mismatches: string[] = [];

  if (snapshot.bodyText.includes(badRefundCopy)) {
    mismatches.push("homepage still renders the repeated refund policy copy");
  }

  for (const staleDate of ["May 2, 2026", "May 9, 2026", "October 12, 2026"]) {
    if (snapshot.bodyText.includes(staleDate)) {
      mismatches.push(`homepage still renders stale course date: ${staleDate}`);
    }
  }

  for (const phrase of requiredCourseCopy) {
    if (!snapshot.bodyText.includes(phrase)) {
      mismatches.push(`homepage missing unique course copy: ${phrase}`);
    }
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "homepage-course-copy",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "homepage-course-copy-summary.json", {
      bodyText: snapshot.bodyText,
      mismatches,
    });
  }

  expect(mismatches).toEqual([]);
});

test("Drive-derived homepage details render without private student data", async ({ page, request }, testInfo) => {
  const snapshot = await captureSnapshot(page, `${localOrigin}/`, {
    viewport: { width: 1280, height: 900 },
  });
  const promoActive = await publishedPromoActive(request);
  const promoText = activeSitePromo.bannerText.replace(/\s*→\s*$/u, "");
  if (!promoActive) expect(snapshot.bodyText).not.toContain(promoText);
  const requiredPhrases = [
    promoActive ? promoText : fallbackAnnouncement,
    "Dental Board Course Details",
    "Radiation Safety X1036",
    "Infection Control IC189",
    "Coronal Polishing CP148",
    "Pit and Fissure Sealants PF186",
  ];
  const mismatches: string[] = [];

  for (const phrase of requiredPhrases) {
    if (!snapshot.bodyText.includes(phrase)) {
      mismatches.push(`homepage missing Drive-derived phrase: ${phrase}`);
    }
  }

  const homepagePrivateEmailScan = snapshot.bodyText.replace(
    /rosevilledentalacademy@gmail\.com/gi,
    "",
  );

  if (/@gmail\.com|@yahoo\.com|@outlook\.com/i.test(homepagePrivateEmailScan)) {
    mismatches.push("homepage appears to expose a private student email address");
  }

  smokeSummary.push({
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "drive-homepage-material",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "drive-homepage-material-summary.json", {
      bodyText: snapshot.bodyText,
      mismatches,
    });
  }

  expect(mismatches).toEqual([]);
});

test("homepage review photos follow the students-in-action proof", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await suppressSitePromo(page.context());
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForLoadState("load").catch(() => undefined);

  const hero = page.locator('[data-rda-home-hero="true"]');
  const students = page.locator('[data-rda-home-students="true"]');
  const reviewSection = page.locator('[data-rda-home-review-highlights="true"]');
  const courseSystem = page.locator('[data-rda-home-course-system="true"]');
  const reviewCards = reviewSection.locator(".rda-review-photo-card");
  const mismatches: string[] = [];

  await expect(reviewSection.getByRole("heading", { name: "What Students Are Saying" })).toBeVisible({
    timeout: 12_000,
  });

  const [heroBox, studentsBox, reviewBox, courseBox] = await Promise.all(
    [hero, students, reviewSection, courseSystem].map((locator) => locator.boundingBox()),
  );

  if (!heroBox || !studentsBox || !reviewBox || !courseBox) {
    mismatches.push("could not measure homepage section placement");
  } else {
    if (studentsBox.y < heroBox.y + heroBox.height - 4) mismatches.push("students-in-action is not below the hero");
    if (reviewBox.y < studentsBox.y + studentsBox.height - 4) mismatches.push("reviews are not below students-in-action");
    if (courseBox.y < reviewBox.y + reviewBox.height - 4) mismatches.push("courses rendered before reviews");
  }

  const imageSources = await reviewCards.evaluateAll((cards) =>
    cards.map((card) => card.querySelector("img")?.getAttribute("src") || ""),
  );
  const reviewText = (await reviewSection.textContent()) ?? "";

  if (imageSources.length !== 6) {
    mismatches.push(`expected 6 review cards, found ${imageSources.length}`);
  }

  if (new Set(imageSources.filter(Boolean)).size !== imageSources.length) {
    mismatches.push("review cards do not use unique photos");
  }

  for (const phrase of [
    "Adriana Nebuloni",
    "Selene",
    "Salvador Garcia",
    "Breana Donahue",
    "77 Google reviews",
    "Read all 77 reviews",
    "Open on Google",
    "\u201cThe 9-week program was well-structured",
  ]) {
    if (!reviewText.includes(phrase)) {
      mismatches.push(`review section missing ${phrase}`);
    }
  }

  if (/\s-\s(?:\d+\s)?(?:week|weeks|month|months|year|years)\sago/i.test(reviewText)) {
    mismatches.push("review section still shows relative date metadata");
  }

  smokeSummary.push({
    imageSources,
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "homepage-review-photos",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "homepage-review-photos-summary.json", { imageSources, mismatches });
  }

  expect(mismatches).toEqual([]);
});

test("homepage gallery preview shows a larger photo showcase", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${localOrigin}/`, { waitUntil: "domcontentloaded", timeout: 120_000 });

  const gallery = page.locator('[data-rda-stable-widget="gallery"][data-rda-gallery-mode="home"]');
  const images = gallery.locator(".ac-gallery-tile img");
  const mismatches: string[] = [];

  await expect(gallery).toBeVisible({ timeout: 12_000 });
  await expect(gallery.getByRole("heading", { name: "Gallery" })).toBeVisible();
  await expect(gallery.getByRole("link", { name: "View the full gallery" })).toHaveAttribute(
    "href",
    "/photos",
  );

  const galleryText = (await gallery.textContent()) ?? "";
  const imageCount = await images.count();
  const imageDetails = await images.evaluateAll((nodes) =>
    nodes.map((image) => ({
      alt: image.getAttribute("alt") || "",
      src: image.getAttribute("src") || "",
    })),
  );
  const uniqueSources = new Set(imageDetails.map((image) => image.src).filter(Boolean));

  if (imageCount !== 12) {
    mismatches.push(`expected 12 homepage gallery photos, found ${imageCount}`);
  }

  if (uniqueSources.size !== imageDetails.length) {
    mismatches.push("homepage gallery preview repeats one or more photos");
  }

  for (const phrase of ["hands-on dental assisting", "radiography", "BLS", "clinical safety"]) {
    if (!galleryText.includes(phrase)) {
      mismatches.push(`homepage gallery copy missing ${phrase}`);
    }
  }

  if (imageDetails.some((image) => image.alt.length === 0 || image.src.length === 0)) {
    mismatches.push("homepage gallery has an image without src or alt text");
  }

  smokeSummary.push({
    imageCount,
    imageDetails,
    mismatches,
    route: "/",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "homepage-gallery-preview",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "homepage-gallery-preview-summary.json", {
      galleryText,
      imageDetails,
      mismatches,
    });
  }

  expect(mismatches).toEqual([]);
});

test("key public pages render full-page image slots after lazy promotion", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const checkedRoutes = ["/", "/dental-assisting-program"];
  const results: Array<{
    blank: Array<{ aid: string; complete: boolean; height: number; index: number; naturalHeight: number; naturalWidth: number; src: string; width: number }>;
    broken: Array<{ aid: string; complete: boolean; height: number; index: number; naturalHeight: number; naturalWidth: number; src: string; width: number }>;
    largeImageCount: number;
    route: string;
  }> = [];

  for (const routePath of checkedRoutes) {
    await page.goto(`${localOrigin}${routePath}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
    await page.waitForLoadState("load").catch(() => undefined);

    for (let index = 0; index < 60; index += 1) {
      const reachedBottom = await page.evaluate(() => {
        // Smooth scrolling restarts on every call and never reaches the page end.
        window.scrollBy({
          behavior: "instant",
          top: Math.max(500, Math.floor(window.innerHeight * 0.85)),
        });
        return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      });

      if (reachedBottom) {
        break;
      }

      await page.waitForTimeout(100);
    }

    await page.waitForTimeout(1_000);

    const result = await page.evaluate(async () => {
      const images = Array.from(document.images);

      await Promise.all(
        images.map(
          (image) =>
            new Promise<void>((resolvePromise) => {
              if (image.complete) {
                resolvePromise();
                return;
              }

              const settle = () => resolvePromise();
              image.addEventListener("load", settle, { once: true });
              image.addEventListener("error", settle, { once: true });
              window.setTimeout(settle, 3_000);
            }),
        ),
      );

      const largeImages = images
        .map((image, index) => {
          const rect = image.getBoundingClientRect();
          const src = image.currentSrc || image.src || image.getAttribute("src") || "";

          return {
            aid: image.getAttribute("data-aid") || image.alt || `image-${index}`,
            complete: image.complete,
            height: Math.round(rect.height),
            index,
            naturalHeight: image.naturalHeight,
            naturalWidth: image.naturalWidth,
            src,
            width: Math.round(rect.width),
          };
        })
        .filter((image) => image.width > 100 && image.height > 100);

      return {
        blank: largeImages.filter(
          (image) =>
            image.naturalWidth <= 1 ||
            /^data:image\/gif/i.test(image.src) ||
            /transparent_placeholder/i.test(image.src),
        ),
        broken: largeImages.filter((image) => !image.complete || image.naturalWidth === 0),
        largeImageCount: largeImages.length,
      };
    });

    results.push({
      ...result,
      route: routePath,
    });
  }

  const mismatches: string[] = [];

  const routesWithBlankImages = results.filter((result) => result.blank.length > 0);
  const routesWithBrokenImages = results.filter((result) => result.broken.length > 0);

  if (routesWithBlankImages.length > 0) {
    mismatches.push(
      `blank large images: ${routesWithBlankImages
        .map((result) => `${result.route}: ${result.blank.map((image) => image.aid).join(", ")}`)
        .join("; ")}`,
    );
  }

  if (routesWithBrokenImages.length > 0) {
    mismatches.push(
      `broken large images: ${routesWithBrokenImages
        .map((result) => `${result.route}: ${result.broken.map((image) => image.aid).join(", ")}`)
        .join("; ")}`,
    );
  }

  smokeSummary.push({
    results,
    routes: checkedRoutes,
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "key-public-page-full-page-images",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "key-public-page-full-page-images-summary.json", {
      mismatches,
      results,
    });
  }

  expect(mismatches).toEqual([]);
});

test("ElevenLabs is absent and the WhatsApp button is in the page shell", async ({
  request,
}, testInfo) => {
  const checkedRoutes = ["/", "/contact", "/m/login"];
  const results: Array<Record<string, unknown>> = [];
  const mismatches: string[] = [];

  for (const routePath of checkedRoutes) {
    const response = await request.get(`${localOrigin}${routePath}`, {
      headers: {
        accept: "text/html,application/xhtml+xml",
      },
      timeout: 120_000,
    });
    const html = await response.text();
    const hasElevenLabs =
      html.includes("<elevenlabs-convai") ||
      html.includes("@elevenlabs/convai-widget-embed") ||
      html.includes("live-elevenlabs-widget");
    const hasWhatsApp = html.includes('class="rda-whatsapp-fab"') && html.includes("wa.me/19165075157");

    if (hasElevenLabs) {
      mismatches.push(`${routePath} still includes the ElevenLabs widget`);
    }

    if (!hasWhatsApp) {
      mismatches.push(`${routePath} missing the WhatsApp floating button`);
    }

    results.push({
      hasElevenLabs,
      hasWhatsApp,
      route: routePath,
      status: response.status(),
    });
  }

  smokeSummary.push({
    mismatches,
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "whatsapp-fab",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "whatsapp-fab-summary.json", {
      mismatches,
      results,
    });
  }

  expect(mismatches).toEqual([]);
});

test("cookie banner is absent from rendered pages", async ({ page }, testInfo) => {
  const results: Array<Record<string, unknown>> = [];
  const mismatches: string[] = [];

  for (const route of ["/", "/contact", "/m/login", "/registration"]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${localOrigin}${route}`, { waitUntil: "domcontentloaded", timeout: 120_000 });
    await page.waitForLoadState("load").catch(() => undefined);

    const result = await page.evaluate(() => {
      const bodyText = document.body.innerText;

      return {
        acceptButtonCount: document.querySelectorAll("[data-aid='FOOTER_COOKIE_CLOSE_RENDERED']")
          .length,
        bannerCount: document.querySelectorAll("[data-aid='FOOTER_COOKIE_BANNER_RENDERED']").length,
        cookieTextPresent: bodyText.includes("This website uses cookies."),
      };
    });

    if (result.bannerCount > 0 || result.acceptButtonCount > 0 || result.cookieTextPresent) {
      mismatches.push(`${route} rendered cookie banner content`);
    }

    results.push({
      ...result,
      route,
    });
  }

  smokeSummary.push({
    mismatches,
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "cookie-banner-removed",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "cookie-banner-removed-summary.json", {
      mismatches,
      results,
    });
  }

  expect(mismatches).toEqual([]);
});

test("faq page uses current board-approval answers without stale mirror copy", async ({ page }, testInfo) => {
  const snapshot = await captureSnapshot(page, `${localOrigin}/faqs-1`, {
    expandDisclosures: true,
    viewport: { width: 1280, height: 900 },
  });
  const requiredPhrases = [
    "Dental Assisting Program FAQs",
    "Radiation Safety X1036",
    "Infection Control IC189",
    "Coronal Polishing CP148",
    "Pit and Fissure Sealants PF186",
    "Does this request reserve a seat?",
    "Expiration Dates Applied to Course Certificates",
    "within 2 years of the application date",
    "within 5 years of the application date",
    "within 10 years of the application date",
    "do not apply to unlicensed dental assistants",
  ];
  const retiredPhrases = [
    "Yes, our provider number is X899.",
    "Yes, our provider number is IC157.",
    "financial aid options",
    "IC157",
    "X899",
  ];

  const missingPhrases = requiredPhrases.filter((phrase) => !snapshot.bodyText.includes(phrase));
  const stalePhrases = retiredPhrases.filter((phrase) => snapshot.bodyText.includes(phrase));

  if (missingPhrases.length > 0 || stalePhrases.length > 0) {
    writeJsonArtifact(testInfo, "faq-answer-summary.json", {
      missingPhrases,
      stalePhrases,
      snapshot,
    });
  }

  smokeSummary.push({
    missingPhrases,
    stalePhrases,
    route: "/faqs-1",
    status: missingPhrases.length === 0 && stalePhrases.length === 0 ? "passed" : "failed",
    type: "faq-copy",
  });

  expect(missingPhrases).toEqual([]);
  expect(stalePhrases).toEqual([]);
});

test("Drive-derived FAQ and instructor material render on public pages", async ({ page }, testInfo) => {
  const faqSnapshot = await captureSnapshot(page, `${localOrigin}/faqs-1`, {
    expandDisclosures: true,
    viewport: { width: 1280, height: 900 },
  });
  const instructorSnapshot = await captureSnapshot(page, `${localOrigin}/meet-the-instructors`, {
    viewport: { width: 1280, height: 900 },
  });
  const mismatches: string[] = [];

  for (const phrase of [
    "Dental Assisting Program FAQs",
    "Common student questions",
    "Does this request reserve a seat?",
    "Do students need to provide patients?",
    "Roseville Dental Academy does not provide patients",
  ]) {
    if (!faqSnapshot.bodyText.includes(phrase)) {
      mismatches.push(`FAQ page missing Drive-derived phrase: ${phrase}`);
    }
  }

  for (const phrase of [
    "Instructor Bios",
    "Jessica",
    "Sajal",
    "Katelyn",
    "RDA-OA Lead Instructor",
  ]) {
    if (!instructorSnapshot.bodyText.includes(phrase)) {
      mismatches.push(`instructors page missing Drive-derived phrase: ${phrase}`);
    }
  }

  for (const retiredPhrase of [
    "There's much to see here",
    "Find out more",
    "Hello WELCOME",
    "Sandra completed the academy",
    "RDA Assistant Instructor Sandra",
  ]) {
    if (instructorSnapshot.bodyText.includes(retiredPhrase)) {
      mismatches.push(`instructors page still includes retired intro copy: ${retiredPhrase}`);
    }
  }

  for (const [routePath, snapshot] of [
    ["/faqs-1", faqSnapshot],
    ["/meet-the-instructors", instructorSnapshot],
  ] as const) {
    const publicSafeBodyText = snapshot.bodyText.replace(
      /rosevilledentalacademy@gmail\.com/gi,
      "",
    );

    if (/@gmail\.com|@yahoo\.com|@outlook\.com/i.test(publicSafeBodyText)) {
      mismatches.push(`${routePath} appears to expose a private student email address`);
    }
  }

  smokeSummary.push({
    mismatches,
    routes: ["/faqs-1", "/meet-the-instructors"],
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "drive-faq-instructors-material",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "drive-faq-instructors-material-summary.json", {
      faqBodyText: faqSnapshot.bodyText,
      instructorBodyText: instructorSnapshot.bodyText,
      mismatches,
    });
  }

  expect(mismatches).toEqual([]);
});

test("Dental Board certificate expiration copy is visible to students and applicants", async ({
  page,
}, testInfo) => {
  const requiredPhrases = [
    "Expiration Dates Applied to Course Certificates",
    "RDA licensure, Orthodontic Assistant (OA) permits, and Dental Sedation Assistant (DSA) permits",
    "within 2 years of the application date",
    "within 5 years of the application date",
    "within 10 years of the application date",
    "do not apply to unlicensed dental assistants",
  ];
  const routes = [
    "/faqs-1",
    "/journey",
    "/infection-control",
    "/radiation-safety",
    "/coronal-polish",
    "/sealants",
    "/resources/how-to-become-a-dental-assistant-in-california",
    "/resources/rda-vs-dental-assistant-california",
  ];
  const mismatches: string[] = [];

  for (const route of routes) {
    const snapshot = await captureSnapshot(page, `${localOrigin}${route}`, {
      viewport: { width: 1280, height: 900 },
    });

    for (const phrase of requiredPhrases) {
      if (!snapshot.bodyText.includes(phrase)) {
        mismatches.push(`${route} missing certificate expiration phrase: ${phrase}`);
      }
    }
  }

  smokeSummary.push({
    mismatches,
    routes,
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "certificate-expiration-copy",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "certificate-expiration-copy-summary.json", {
      mismatches,
      routes,
    });
  }

  expect(mismatches).toEqual([]);
});

test("Infection Control copy distinguishes the eight-hour option from role-specific requirements", async ({ page, request }) => {
  const guidePath = "/resources/california-8-hour-infection-control-requirement";
  const expectations: Array<{ phrases: string[]; route: string }> = [
    {
      route: "/infection-control",
      phrases: [
        "California Infection Control Training: Check Your Role",
        "Training requirements depend on your role",
        "The Board-approved 8-hour course is one training option",
        "Check current Dental Board requirements",
      ],
    },
    {
      route: "/faqs-1",
      phrases: ["How should employers check a dental assistant's Infection Control training?"],
    },
    {
      route: guidePath,
      phrases: [
        "California Infection Control Training Options for Dental Assistants",
        "Confirm the training that applies to your duties",
        "Upcoming Infection Control dates:",
      ],
    },
    {
      route: "/lp/infection-control-office-compliance",
      phrases: [
        "current Dental Board requirements",
        "Board-approved 8-hour Infection Control course (IC189)",
        "one option",
      ],
    },
  ];

  for (const { phrases, route } of expectations) {
    const snapshot = await captureSnapshot(page, `${localOrigin}${route}`, {
      viewport: { width: 1280, height: 900 },
    });
    expect(snapshot.status, route).toBe(200);
    for (const phrase of phrases) expect(snapshot.bodyText, route).toContain(phrase);
    expect(snapshot.bodyText, route).not.toContain("every unlicensed dental assistant must complete");
    expect(snapshot.bodyText, route).not.toContain("regardless of hire date");
    expect(snapshot.bodyText, route).not.toContain("January 1, 2025");
  }

  // Both displayed FAQ collections must retain identical answers in JSON-LD.
  const faqCollections = [
    { route: "/faqs-1", schema: "script#rda-ld-faq", cards: ".rda-student-faq-card", questions: "[data-slot='card-title']" },
    { route: guidePath, schema: "script[id^='rda-ld-article-faq-']", cards: "section[aria-labelledby='resource-faq-heading'] details", questions: "summary span" },
  ];
  for (const collection of faqCollections) {
    await page.goto(`${localOrigin}${collection.route}`);
    const schema = JSON.parse((await page.locator(collection.schema).textContent()) ?? "{}") as {
      mainEntity?: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    expect(JSON.stringify(schema)).not.toMatch(/must complete[^.]*8-hour Infection Control/i);
    const cards = page.locator(collection.cards);
    const questions = await cards.locator(collection.questions).allTextContents();
    expect(questions.length).toBeGreaterThan(0);
    expect((schema.mainEntity ?? []).map((item) => item.name)).toEqual(questions);
    expect((schema.mainEntity ?? []).map((item) => item.acceptedAnswer.text)).toEqual(
      await cards.locator("p").allTextContents(),
    );
  }

  for (const slug of ["how-to-become-a-dental-assistant-in-california", "rda-vs-dental-assistant-california"]) {
    const html = await (await request.get(`${localOrigin}/resources/${slug}`)).text();
    expect(html).not.toMatch(/(?:must complete|provided you complete)[^.]*8-hour Infection Control/i);
  }

  const sitemap = await (await request.get(`${localOrigin}/sitemap.website.xml`)).text();
  const llms = await (await request.get(`${localOrigin}/llms.txt`)).text();
  expect(sitemap).toContain(guidePath);
  expect(llms).toContain(guidePath);
  expect(llms).toContain("approved 8-hour course option");
  expect(llms).not.toContain("every unlicensed dental assistant must complete it");
  expect(llms).not.toContain("Board approved dental training school");
});

test("photos page renders the full live-site gallery inventory", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${localOrigin}/photos`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForSelector(".rda-gallery-item img", { timeout: 12_000 });

  for (let index = 0; index < 40; index += 1) {
    const reachedBottom = await page.evaluate(() => {
      window.scrollBy(0, Math.max(360, Math.floor(window.innerHeight * 0.85)));
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    });

    if (reachedBottom) {
      break;
    }

    await page.waitForTimeout(100);
  }

  const result = await page.evaluate(async () => {
    const images = Array.from(document.querySelectorAll<HTMLImageElement>(".rda-gallery-item img"));

    await Promise.all(
      images.map(
        (image) =>
          new Promise<void>((resolvePromise) => {
            if (image.complete && image.naturalWidth > 0) {
              resolvePromise();
              return;
            }

            const settle = () => resolvePromise();
            image.addEventListener("load", settle, { once: true });
            image.addEventListener("error", settle, { once: true });
            window.setTimeout(settle, 3_000);
          }),
      ),
    );

    return {
      broken: images
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => image.currentSrc || image.getAttribute("src") || image.alt),
      count: images.length,
    };
  });

  const mismatches: string[] = [];

  if (result.count !== 76) {
    mismatches.push(`expected 76 live gallery photos, found ${result.count}`);
  }

  if (result.broken.length > 0) {
    mismatches.push(`broken gallery images: ${result.broken.join(", ")}`);
  }

  smokeSummary.push({
    broken: result.broken,
    count: result.count,
    route: "/photos",
    status: mismatches.length === 0 ? "passed" : "failed",
    type: "photos-live-gallery",
  });

  if (mismatches.length > 0) {
    writeJsonArtifact(testInfo, "photos-live-gallery-summary.json", {
      mismatches,
      result,
    });
  }

  expect(mismatches).toEqual([]);
});

test("alias routes match their canonical mirrored routes", async ({ browser }, testInfo) => {
  const results: Array<Record<string, unknown>> = [];

  for (const alias of aliasMappings) {
    const aliasPage = await browser.newPage();
    const canonicalPage = await browser.newPage();

    try {
      const aliasSnapshot = await captureSnapshot(
        aliasPage,
        `${localOrigin}${alias.aliasPath}`,
        { viewport: { width: 1280, height: 900 } },
      );
      const canonicalSnapshot = await captureSnapshot(
        canonicalPage,
        `${localOrigin}${alias.canonicalPath}`,
        { viewport: { width: 1280, height: 900 } },
      );

      const mismatches: string[] = [];

      if (aliasSnapshot.status !== canonicalSnapshot.status) {
        mismatches.push(`status ${aliasSnapshot.status} !== ${canonicalSnapshot.status}`);
      }

      if (aliasSnapshot.title !== canonicalSnapshot.title) {
        mismatches.push(`title "${aliasSnapshot.title}" !== "${canonicalSnapshot.title}"`);
      }

      if (aliasSnapshot.bodyText !== canonicalSnapshot.bodyText) {
        mismatches.push("body text drifted from canonical");
      }

      if (JSON.stringify(aliasSnapshot.visibleLinks) !== JSON.stringify(canonicalSnapshot.visibleLinks)) {
        mismatches.push("visible links drifted from canonical");
      }

      results.push({
        alias: alias.aliasPath,
        canonical: alias.canonicalPath,
        mismatches,
        status: mismatches.length === 0 ? "passed" : "failed",
      });

      expect(mismatches, `${alias.aliasPath} should match ${alias.canonicalPath}`).toEqual([]);
    } finally {
      await aliasPage.close();
      await canonicalPage.close();
    }
  }

  smokeSummary.push(...results);
  writeJsonArtifact(testInfo, "alias-summary.json", results);
});

test("local SEO landing pages serve indexable metadata, schema, and sitemap entries", async ({
  page,
  request,
}) => {
  const landingPages: Array<{ path: string; title: string; h1: string }> = [
    {
      path: "/dental-assisting-school",
      title: "Dental Assistant School near Sacramento & Roseville | 9 Weeks",
      h1: "Dental Assistant School near Sacramento and Roseville",
    },
    ...[
      ["sacramento", "Sacramento", "Sacramento"],
      ["rocklin", "Rocklin", "Rocklin"],
      ["lincoln", "Lincoln, CA", "Lincoln"],
      ["folsom", "Folsom", "Folsom"],
      ["citrus-heights", "Citrus Heights", "Citrus Heights"],
      ["auburn", "Auburn, CA", "Auburn"],
      ["granite-bay", "Granite Bay", "Granite Bay"],
      ["antelope", "Antelope, CA", "Antelope"],
      ["orangevale", "Orangevale", "Orangevale"],
      ["fair-oaks", "Fair Oaks", "Fair Oaks"],
      ["carmichael", "Carmichael", "Carmichael"],
      ["rancho-cordova", "Rancho Cordova", "Rancho Cordova"],
      ["natomas", "Natomas", "Natomas"],
    ].map(([slug, titleCity, h1City]) => ({
      path: `/dental-assisting-school/${slug}`,
      title: `Dental Assistant School near ${titleCity} | 9-Week Program`,
      h1: `Dental Assistant School near ${h1City}`,
    })),
    {
      path: "/dental-assisting-school/yuba-city",
      title: "Dental Assistant School & RDA Courses near Yuba City",
      h1: "Dental Assistant School near Yuba City",
    },
    {
      path: "/for-dental-offices",
      title: "Courses for Dental Offices | Roseville Dental Academy",
      h1: "Infection Control and Certification Courses for Dental Offices",
    },
    {
      path: "/rda-certification-courses",
      title: "RDA Certification Courses | Roseville Dental Academy",
      h1: "RDA Certification Courses in Roseville",
    },
    {
      path: "/es/programa-de-asistente-dental",
      title: "Programa de Asistente Dental | Roseville Dental Academy",
      h1: "Programa de Asistente Dental",
    },
    {
      path: "/es/como-ser-asistente-dental-en-california",
      title: "Cómo Ser Asistente Dental en California | Roseville Dental Academy",
      h1: "Cómo ser asistente dental en California",
    },
    {
      path: "/es/certificacion-rayos-x-dental-california",
      title: "Certificación de Rayos X Dental en California | Roseville (X1036)",
      h1: "Cómo obtener la certificación de rayos X dental en California",
    },
    {
      path: "/es/cuanto-gana-un-asistente-dental-en-sacramento",
      title: "Cuánto Gana un Asistente Dental en Sacramento | Guía California",
      h1: "Cuánto gana un asistente dental en el área de Sacramento",
    },
  ];
  expect(landingPages.map((landing) => landing.path)).toEqual([
    "/dental-assisting-school",
    "/dental-assisting-school/sacramento",
    "/dental-assisting-school/rocklin",
    "/dental-assisting-school/lincoln",
    "/dental-assisting-school/folsom",
    "/dental-assisting-school/citrus-heights",
    "/dental-assisting-school/auburn",
    "/dental-assisting-school/granite-bay",
    "/dental-assisting-school/antelope",
    "/dental-assisting-school/orangevale",
    "/dental-assisting-school/fair-oaks",
    "/dental-assisting-school/carmichael",
    "/dental-assisting-school/rancho-cordova",
    "/dental-assisting-school/natomas",
    "/dental-assisting-school/yuba-city",
    "/for-dental-offices",
    "/rda-certification-courses",
    "/es/programa-de-asistente-dental",
    "/es/como-ser-asistente-dental-en-california",
    "/es/certificacion-rayos-x-dental-california",
    "/es/cuanto-gana-un-asistente-dental-en-sacramento",
  ]);
  const sitemap = await (await request.get(`${localOrigin}/sitemap.website.xml`)).text();
  const llms = await (await request.get(`${localOrigin}/llms.txt`)).text();
  const mismatches: string[] = [];

  for (const landing of landingPages) {
    const response = await page.goto(`${localOrigin}${landing.path}`, {
      waitUntil: "domcontentloaded",
      timeout: 120_000,
    });

    expect(response?.status(), landing.path).toBe(200);
    await expect(page, landing.path).toHaveTitle(landing.title);
    await expect(page.locator("h1"), landing.path).toHaveCount(1);
    await expect(page.locator("h1"), landing.path).toHaveText(landing.h1);

    const seo = await page.evaluate(() => ({
      canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? "",
      jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map(
        (node) => JSON.parse(node.textContent ?? "null") as Record<string, unknown>,
      ),
    }));

    expect(new URL(seo.canonical).pathname, landing.path).toBe(landing.path);
    const types = seo.jsonLd.map((entry) => entry?.["@type"]);
    expect(types, landing.path).toContain("BreadcrumbList");
    expect(types, landing.path).toContain("FAQPage");
    for (const entry of seo.jsonLd) {
      expect(entry, landing.path).not.toHaveProperty("aggregateRating");
    }

    if (!sitemap.includes(`${landing.path}<`)) {
      mismatches.push(`sitemap missing ${landing.path}`);
    }
    if (!llms.includes(`${landing.path})`)) {
      mismatches.push(`llms.txt missing ${landing.path}`);
    }
  }

  const expectedHreflang = {
    "en-US": "/dental-assisting-program",
    "es-US": "/es/programa-de-asistente-dental",
    "x-default": "/dental-assisting-program",
  } as const;

  const readHreflangMap = () =>
    page.evaluate(() => {
      const map: Record<string, string> = {};
      for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')) {
        map[link.hreflang] = new URL(link.href).pathname;
      }
      return map;
    });

  for (const pairedPath of ["/dental-assisting-program", "/es/programa-de-asistente-dental"]) {
    await page.goto(`${localOrigin}${pairedPath}`, { waitUntil: "domcontentloaded" });
    const hreflang = await readHreflangMap();
    expect(hreflang, pairedPath).toMatchObject(expectedHreflang);
    expect(hreflang["es-US"], `${pairedPath} must keep es-US`).toBe(
      "/es/programa-de-asistente-dental",
    );
    expect(hreflang["en-US"], `${pairedPath} must keep en-US`).toBe("/dental-assisting-program");
    expect(hreflang["x-default"], `${pairedPath} must keep x-default`).toBe(
      "/dental-assisting-program",
    );
  }

  await page.goto(`${localOrigin}/es/programa-de-asistente-dental`, { waitUntil: "domcontentloaded" });
  await expect(page.locator("main#rda-main-content")).toHaveAttribute("lang", "es");

  const missingCity = await request.get(`${localOrigin}/dental-assisting-school/not-a-city`);
  expect(missingCity.status()).toBe(404);
  expect(mismatches).toEqual([]);
});

test("admissions answers agree across guides, FAQs and the AI-readable summary", async ({ page, request }) => {
  const coursePath = "/dental-assisting-program";
  for (const slug of ["how-to-become-a-dental-assistant-in-california", "dental-assisting-school-cost-california", "how-long-does-it-take-to-become-a-dental-assistant"]) {
    await page.goto(`${localOrigin}/resources/${slug}`);
    const guide = page.locator("main");
    await expect(guide.locator("a[href$='/become_licensed_rda.shtml']")).toBeVisible();
    await expect(guide.locator("a[href$='dap-registration-form.pdf']")).toBeVisible();
    await expect(guide).not.toContainText(/bundles the certificates|combines online lectures/i);
    await expect(guide.locator(`a[href="${coursePath}#quick-sign-up"]`)).toHaveText(/Ask about the next start date/);
  }
  await page.locator(`main a[href="${coursePath}#quick-sign-up"]`).click();
  await expect(page.locator('#quick-sign-up input[name="course_interest"]')).toHaveValue(/Dental Assisting/i);

  const summary = await (await request.get(`${localOrigin}/llms.txt`)).text();
  const da = summary.split("\n").find((line) => line.startsWith("- [Dental Assisting Program]"));
  expect(da).toContain("separate course selections");
  expect(da).not.toMatch(/online lectures/i);

  await page.goto(`${localOrigin}/radiation-safety`);
  const decision = page.locator('[data-rda-course-decision="radiation-safety"]');
  await expect(decision.getByRole("heading", { name: /X-ray certified near Sacramento/i })).toBeVisible();
  await expect(decision).toContainText("not pregnant");
  await expect(decision.locator("a[href$='/course_rs.pdf']")).toBeVisible();
  await expect(page.locator("#upcoming-classes")).toHaveText("Upcoming Class Dates");
});

test.afterAll(async () => {
  writeSuiteSummary("smoke.json", {
    generatedAt: new Date().toISOString(),
    localOrigin,
    results: smokeSummary,
  });
});

test("guide tables and section links are complete in the server HTML", async ({ page, request }) => {
  const slugs = [
    "how-to-become-a-dental-assistant-in-california",
    "dental-assisting-school-cost-california",
    "how-long-does-it-take-to-become-a-dental-assistant",
    "rda-vs-dental-assistant-california",
    "how-to-get-rda-license-california",
    "dental-assistant-salary-sacramento",
    "course-certificates-vs-rda-license-renewal-california",
  ];
  const internalLinks = new Set<string>();

  for (const article of resourceArticles) {
    for (const section of article.sections) {
      for (const link of section.links ?? []) internalLinks.add(link.href);
      for (const row of section.table?.rows ?? []) {
        expect(row, `${article.slug} ${section.id}`).toHaveLength(section.table?.columns.length ?? 0);
      }
    }
  }
  for (const href of internalLinks) {
    expect((await request.get(`${localOrigin}${href}`)).status(), href).toBe(200);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const slug of slugs) {
    await page.goto(`${localOrigin}/resources/${slug}`, { waitUntil: "domcontentloaded" });
    const tables = page.locator("main table");
    expect(await tables.count(), slug).toBeGreaterThan(0);
    for (const table of await tables.all()) {
      await expect(table.locator("caption")).not.toBeEmpty();
      expect(await table.locator("tbody th[scope='row']").count()).toBe(await table.locator("tbody tr").count());
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      `${slug} must not scroll sideways on a phone`,
    ).toBeLessThanOrEqual(0);
  }
});
