import { execFileSync } from "node:child_process";
import path from "node:path";

import { expect, test } from "@playwright/test";

// Rendered-page checks for the "New year, new career" start-date copy. Each
// scenario renders the real route components (page body and FAQPage JSON-LD)
// plus the Front Office generateMetadata under a schedule override, so meta
// descriptions, FAQs, structured data, and start badges are checked together.
//
// Playwright's JSX transform is not React-compatible, so the routes are
// compiled with Next's SWC transform and rendered with react-dom/server in a
// child process (tests/support/render-new-year-routes.mjs).

type Entry = { courseId: string; isoDate: string; status: "open" | "full" };
type Snapshot = { entries: Entry[]; reviewedOn: string; source: "committed" | "dashboard" };
type Metadata = { description?: string; openGraph?: { description?: string }; twitter?: { description?: string } };
type Surfaces = { hub: string; frontOffice: string; guide: string; frontOfficeMetadata: Metadata };

const root = path.resolve(__dirname, "..");

function renderScenario(snapshot: Snapshot): Surfaces {
  const stdout = execFileSync(
    process.execPath,
    [path.join(root, "tests/support/render-new-year-routes.mjs"), JSON.stringify(snapshot)],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const marker = stdout.indexOf("__SURFACES__");
  expect(marker, stdout.slice(-2000)).toBeGreaterThanOrEqual(0);
  return JSON.parse(stdout.slice(marker + "__SURFACES__".length)) as Surfaces;
}

function faqJsonLdText(html: string): string {
  const answers: string[] = [];
  for (const match of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>(.*?)<\/script>/g)) {
    const data = JSON.parse(match[1]);
    const items = Array.isArray(data) ? data : (data["@graph"] ?? [data]);
    for (const item of items) {
      if (item["@type"] !== "FAQPage") continue;
      for (const question of item.mainEntity ?? []) {
        answers.push(`${question.name} | ${question.acceptedAnswer.text}`);
      }
    }
  }
  return answers.join("\n");
}

function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

function metadataDescriptions(metadata: Metadata): string[] {
  return [metadata.description, metadata.openGraph?.description, metadata.twitter?.description].map(
    (value) => value ?? "",
  );
}

function pages(surfaces: Surfaces) {
  return { hub: surfaces.hub, frontOffice: surfaces.frontOffice, guide: surfaces.guide };
}

const FO = "dental-front-desk-program";
const DA = "dental-assisting-program";

test("rendered campaign pages follow a later open front office date when January 9 is full", () => {
  const surfaces = renderScenario({
    source: "dashboard",
    reviewedOn: "2026-12-16",
    entries: [
      { courseId: FO, isoDate: "2027-01-09", status: "full" },
      { courseId: FO, isoDate: "2027-03-06", status: "open" },
      { courseId: DA, isoDate: "2027-01-11", status: "open" },
    ],
  });

  const descriptions = metadataDescriptions(surfaces.frontOfficeMetadata);
  expect(descriptions.every(Boolean)).toBe(true);
  for (const description of descriptions) {
    expect(description).toContain("starts March 6, 2027");
    expect(description).not.toContain("January 9");
  }

  for (const [name, html] of Object.entries(pages(surfaces))) {
    const faqs = faqJsonLdText(html);
    expect(faqs.length, `${name} FAQPage JSON-LD`).toBeGreaterThan(0);
    expect(faqs, `${name} FAQPage JSON-LD`).not.toContain("January 9");
    expect(faqs, `${name} FAQPage JSON-LD`).toContain("March 6, 2027");
    const body = visibleText(html);
    expect(body, `${name} body`).not.toContain("January 9, 2027");
    expect(body, `${name} body`).toContain("March 6, 2027");
  }
  expect(faqJsonLdText(surfaces.hub)).toContain("The next open Dental Assisting Program start is January 11, 2027.");
});

test("rendered campaign pages ask admissions once January 9 has elapsed with no future date", () => {
  const surfaces = renderScenario({
    source: "dashboard",
    reviewedOn: "2027-01-10",
    entries: [
      { courseId: FO, isoDate: "2027-01-09", status: "open" },
      { courseId: DA, isoDate: "2027-01-11", status: "open" },
    ],
  });

  const descriptions = metadataDescriptions(surfaces.frontOfficeMetadata);
  expect(descriptions.every(Boolean)).toBe(true);
  for (const description of descriptions) {
    expect(description).toContain("admissions confirms");
    expect(description).not.toContain("January 9");
  }

  for (const [name, html] of Object.entries(pages(surfaces))) {
    const faqs = faqJsonLdText(html);
    expect(faqs.length, `${name} FAQPage JSON-LD`).toBeGreaterThan(0);
    expect(faqs, `${name} FAQPage JSON-LD`).not.toContain("January 9");
    expect(faqs, `${name} FAQPage JSON-LD`).toContain("Admissions confirms the next start date");
    const body = visibleText(html);
    expect(body, `${name} body`).not.toContain("January 9, 2027");
    expect(body, `${name} body`).toContain("Admissions confirms the next start date");
  }
});

test("rendered campaign pages drop the January 9 fallback when the dashboard feed is empty", () => {
  const surfaces = renderScenario({ source: "dashboard", reviewedOn: "2026-12-16", entries: [] });
  for (const description of metadataDescriptions(surfaces.frontOfficeMetadata)) {
    expect(description).not.toContain("January 9");
  }
  for (const [name, html] of Object.entries(pages(surfaces))) {
    expect(faqJsonLdText(html), `${name} FAQPage JSON-LD`).not.toContain("January 9");
    expect(visibleText(html), `${name} body`).not.toContain("January 9, 2027");
  }
});

test("rendered campaign pages use the January 9 fallback only for the committed fixture", () => {
  const surfaces = renderScenario({
    source: "committed",
    reviewedOn: "2026-10-14",
    entries: [{ courseId: DA, isoDate: "2026-11-20", status: "open" }],
  });
  for (const description of metadataDescriptions(surfaces.frontOfficeMetadata)) {
    expect(description).toContain("starts January 9, 2027");
    expect(description).not.toContain("Saturday, January 9");
  }
  for (const [name, html] of Object.entries(pages(surfaces))) {
    expect(faqJsonLdText(html), `${name} FAQPage JSON-LD`).toContain("January 9, 2027");
    expect(visibleText(html), `${name} body`).not.toContain("Saturday, January 9");
  }
});
