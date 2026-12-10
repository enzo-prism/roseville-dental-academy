import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import {
  getAdsId,
  getAdsLeadSendTo,
  getMeasurementId,
  GOOGLE_ADS_LEAD_CONVERSION_LABEL,
} from "@/lib/ga-config";
import { localOrigin, suppressSeasonalTheme, suppressSitePromo } from "./support/qa-helpers";

const ADS_ID = "AW-1012019828";
const LEAD_SEND_TO = `${ADS_ID}/${GOOGLE_ADS_LEAD_CONVERSION_LABEL}`;
const SYNTHETIC = {
  email: "synthetic-ads-measurement@example.test",
  name: "Synthetic Ads Student",
  phone: "916-555-0144",
};

type GtagWindow = Window & {
  __rdaTestGtagEvents?: unknown[][];
  gtag?: (...args: unknown[]) => void;
};

function withAdsEnv(value: string | undefined, run: () => void) {
  const previous = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  try {
    if (value === undefined) {
      delete process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
    } else {
      process.env.NEXT_PUBLIC_GOOGLE_ADS_ID = value;
    }
    run();
  } finally {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
    } else {
      process.env.NEXT_PUBLIC_GOOGLE_ADS_ID = previous;
    }
  }
}

async function gotoSettled(page: Page, path: string) {
  await suppressSitePromo(page.context());
  await page.goto(`${localOrigin}${path}`, {
    timeout: 120_000,
    waitUntil: "domcontentloaded",
  });
  await page.waitForLoadState("load").catch(() => undefined);
  await page.waitForTimeout(1_200);
}

async function captureGtag(page: Page) {
  await page.addInitScript(() => {
    const analyticsWindow = window as GtagWindow;
    analyticsWindow.__rdaTestGtagEvents = [];
    analyticsWindow.gtag = (...args: unknown[]) => {
      analyticsWindow.__rdaTestGtagEvents?.push(args);
    };
  });
}

async function gtagEvents(page: Page) {
  return page.evaluate(() => (window as GtagWindow).__rdaTestGtagEvents ?? []);
}

function conversionEvents(events: unknown[][]) {
  return events.filter(
    (event): event is ["event", "conversion", Record<string, unknown>?] =>
      event[0] === "event" && event[1] === "conversion",
  );
}

function multipartField(body: string, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return body.match(new RegExp(`name="${escaped}"\\r\\n\\r\\n([^\\r]*)`))?.[1];
}

async function fillHomepageSignup(page: Page) {
  const form = page.locator('form[data-rda-signup-form="true"]').first();
  await form.locator(".ac-tile").first().click();
  await form.locator('input[name="Name"]').fill(SYNTHETIC.name);
  await form.locator('input[name="_replyto"]').fill(SYNTHETIC.email);
  await form.locator('input[name="Phone"]').fill(SYNTHETIC.phone);
  await form.locator(".ac-pill", { hasText: "Google search" }).click();
  return form;
}

test.describe("Google Ads conversion tracking", () => {
  test.beforeEach(async ({ context }) => {
    await suppressSeasonalTheme(context);
  });

  test("getAdsId follows the GA measurement-id env fallback pattern", () => {
    withAdsEnv(undefined, () => {
      expect(getAdsId()).toBe(ADS_ID);
      expect(getAdsLeadSendTo()).toBe(LEAD_SEND_TO);
    });
    withAdsEnv("   ", () => {
      expect(getAdsId()).toBe(ADS_ID);
    });
    withAdsEnv("AW-0000000000", () => {
      expect(getAdsId()).toBe("AW-0000000000");
      expect(getAdsLeadSendTo()).toBe(`AW-0000000000/${GOOGLE_ADS_LEAD_CONVERSION_LABEL}`);
    });
  });

  test("vercel.json redirects /lp and /thank-you without swallowing /lp landers", () => {
    const vercelConfig = JSON.parse(
      readFileSync(resolve(process.cwd(), "vercel.json"), "utf8"),
    ) as { redirects: Array<{ destination: string; permanent: boolean; source: string }> };
    const redirects = Object.fromEntries(
      vercelConfig.redirects.map((redirect) => [redirect.source, redirect]),
    );

    expect(redirects["/lp/infection-control"]).toMatchObject({
      destination: "/lp/infection-control-office-compliance",
      permanent: false,
    });
    expect(redirects["/lp"]).toMatchObject({
      destination: "/dental-assisting-program",
      permanent: false,
    });
    expect(redirects["/thank-you"]).toMatchObject({
      destination: "/",
      permanent: false,
    });
    expect(redirects["/courses"]).toMatchObject({
      destination: "/",
      permanent: false,
    });
    expect(redirects["/schedule"]).toMatchObject({
      destination: "/",
      permanent: false,
    });
    expect(redirects["/class-dates"]).toMatchObject({
      destination: "/",
      permanent: false,
    });
    expect(redirects["/dental-assisting"]).toMatchObject({
      destination: "/dental-assisting-program",
      permanent: false,
    });
    expect(redirects["/bls"]).toMatchObject({
      destination: "/bls-cpr-1",
      permanent: false,
    });
    expect(redirects["/de"]).toMatchObject({
      destination: "/dental-assisting-program",
      permanent: false,
    });
    expect(redirects["/n95-fit-test"]).toMatchObject({
      destination: "/",
      permanent: false,
    });
    expect(vercelConfig.redirects.some((redirect) => redirect.source.includes("/lp/:"))).toBe(
      false,
    );
    expect(vercelConfig.redirects.some((redirect) => redirect.source.includes("/lp*"))).toBe(
      false,
    );
    expect(
      vercelConfig.redirects.some((redirect) => /[:*]/.test(redirect.source.replace("%2F", ""))),
    ).toBe(false);

    const nextConfigSource = readFileSync(resolve(process.cwd(), "next.config.ts"), "utf8");
    for (const source of [
      "/lp/infection-control",
      "/lp",
      "/thank-you",
      "/courses",
      "/schedule",
      "/class-dates",
      "/dental-assisting",
      "/bls",
      "/de",
      "/n95-fit-test",
    ]) {
      expect(nextConfigSource).toContain(`source: "${source}"`);
    }
    expect(nextConfigSource).toContain('destination: "/bls-cpr-1"');
    expect(nextConfigSource).toContain('destination: "/dental-assisting-program"');
    expect(nextConfigSource).not.toContain("permanent: true");
  });

  test("bootstrap configs GA4 and Google Ads once from a single gtag.js tag", async ({
    page,
  }) => {
    await gotoSettled(page, "/");
    const measurementId = getMeasurementId();
    const adsId = getAdsId();
    const result = await page.evaluate(
      ({ adsId: expectedAdsId, measurementId: expectedMeasurementId }) => {
        const bootstrap = document.querySelector("#rda-google-analytics");
        const text = bootstrap?.textContent ?? "";
        const count = (needle: string) => {
          let total = 0;
          let from = 0;
          while (from < text.length) {
            const at = text.indexOf(needle, from);
            if (at === -1) {
              return total;
            }
            total += 1;
            from = at + needle.length;
          }
          return total;
        };

        return {
          adsConfigCount: count(`gtag('config', '${expectedAdsId}'`),
          bootstrapCount: document.querySelectorAll("#rda-google-analytics").length,
          gaConfigCount: count(`gtag('config', '${expectedMeasurementId}'`),
          gtagScriptCount: document.querySelectorAll(
            'script[src*="googletagmanager.com/gtag/js"]',
          ).length,
          gtagScriptIds: [...document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]')].map(
            (script) => new URL((script as HTMLScriptElement).src).searchParams.get("id"),
          ),
        };
      },
      { adsId, measurementId },
    );

    expect(result.bootstrapCount).toBe(1);
    expect(result.gtagScriptCount).toBe(1);
    expect(result.gtagScriptIds).toEqual([measurementId]);
    expect(result.gaConfigCount).toBe(1);
    expect(result.adsConfigCount).toBe(1);
  });

  test("accepted Formspree 200 fires the AW conversion once with the lead event id", async ({
    page,
  }) => {
    await captureGtag(page);
    let postedBody = "";
    await page.route("https://formspree.io/f/**", async (route) => {
      postedBody = route.request().postData() ?? "";
      await route.fulfill({
        body: JSON.stringify({ ok: true }),
        contentType: "application/json",
        status: 200,
      });
    });
    await page.route("**/api/attribution/receipt-token", (route) =>
      route.fulfill({
        body: JSON.stringify({ token: "google-ads-test-token" }),
        contentType: "application/json",
        status: 201,
      }),
    );
    await page.route("**/api/attribution/receipt", (route) =>
      route.fulfill({ body: "{}", contentType: "application/json", status: 202 }),
    );

    await gotoSettled(page, "/");
    const form = await fillHomepageSignup(page);
    await form.getByRole("button", { name: /Request next steps/ }).click();
    await expect(page.locator('[data-rda-lead-form-success="true"]')).toBeVisible({
      timeout: 15_000,
    });

    const leadEventId = multipartField(postedBody, "lead_event_id");
    expect(leadEventId).toMatch(/^[0-9a-f-]{36}$/);

    const conversions = conversionEvents(await gtagEvents(page));
    expect(conversions).toHaveLength(1);
    expect(conversions[0][2]).toEqual({
      send_to: LEAD_SEND_TO,
      transaction_id: leadEventId,
    });
    const serialized = JSON.stringify(conversions);
    for (const secret of Object.values(SYNTHETIC)) {
      expect(serialized).not.toContain(secret);
    }

    await page.evaluate((eventId) => {
      const formNode = document.createElement("form");
      formNode.dataset.rdaSignupForm = "true";
      document.body.appendChild(formNode);
      formNode.dispatchEvent(
        new CustomEvent("rda:lead-form-success", {
          bubbles: true,
          detail: {
            acceptedFields: [["Interested classes[]", "Dental Assisting Program"]],
            leadEventId: eventId,
          },
        }),
      );
      formNode.remove();
    }, leadEventId);
    expect(conversionEvents(await gtagEvents(page))).toHaveLength(1);
  });

  test("Formspree failure does not fire the AW conversion", async ({ page }) => {
    await captureGtag(page);
    await page.route("https://formspree.io/f/**", async (route) => {
      await route.fulfill({
        body: JSON.stringify({ error: "synthetic_failure" }),
        contentType: "application/json",
        status: 500,
      });
    });
    await page.route("**/api/attribution/receipt", (route) =>
      route.fulfill({ body: "{}", contentType: "application/json", status: 202 }),
    );

    await gotoSettled(page, "/");
    const form = await fillHomepageSignup(page);
    await form.getByRole("button", { name: /Request next steps/ }).click();
    await expect(page.locator('[data-rda-lead-form-error="true"]')).toBeVisible();

    expect(conversionEvents(await gtagEvents(page))).toHaveLength(0);
  });

  test("legacy marketing paths redirect and /lp landers stay reachable", async ({ request }) => {
    const expectedRedirects: Array<{ destination: string; source: string }> = [
      { source: "/lp", destination: "/dental-assisting-program" },
      { source: "/lp/infection-control", destination: "/lp/infection-control-office-compliance" },
      { source: "/thank-you", destination: "/" },
      { source: "/courses", destination: "/" },
      { source: "/schedule", destination: "/" },
      { source: "/class-dates", destination: "/" },
      { source: "/dental-assisting", destination: "/dental-assisting-program" },
      { source: "/bls", destination: "/bls-cpr-1" },
      { source: "/de", destination: "/dental-assisting-program" },
      { source: "/n95-fit-test", destination: "/" },
    ];

    for (const { source, destination } of expectedRedirects) {
      const response = await request.get(source, { maxRedirects: 0 });
      expect(response.status(), source).toBe(307);
      expect(new URL(response.headers()["location"] ?? "", localOrigin).pathname).toBe(
        destination,
      );
    }

    const reachable = [
      "/",
      "/dental-assisting-program",
      "/bls-cpr-1",
      "/infection-control",
      "/dental-assisting-school",
      "/lp/dental-assisting-enroll",
      "/lp/infection-control-office-compliance",
    ];
    for (const path of reachable) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(200);
    }
  });
});
