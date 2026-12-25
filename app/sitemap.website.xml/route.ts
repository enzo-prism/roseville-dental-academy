import { COURSE_SCHEDULE_REVIEWED_ON } from "@/lib/course-schedule";
import { frontOfficeRoute } from "@/lib/front-office-program";
import { journeyRoute } from "@/lib/journey-roadmap-data";
import { newYearFrontOfficeRoute, newYearHubRoute } from "@/lib/new-year-campaign";
import {
  getPublicSitemapRoutes,
  type LiveRoute,
} from "@/lib/live-route-data";
import { getLocalSeoSitemapRoutes, localCities, localCityPath } from "@/lib/local-seo-pages";
import {
  getResourceSitemapRoutes,
  resourceArticlePath,
  resourceArticles,
} from "@/lib/resource-articles";
import { reviewsRoute } from "@/lib/reviews-route";
import { getSeoLandingSitemapRoutes } from "@/lib/seo-landing-pages";
import { SITE_URL } from "@/lib/site-config";
import {
  getSpanishGuideSitemapRoutes,
  spanishGuidePath,
  spanishGuides,
} from "@/lib/spanish-guides";

export const dynamic = "force-static";

const SITE_SEO_REFRESH_DATE = "2026-12-07";

// Pages whose main content changed after the site-wide refresh above.
const CONTENT_UPDATED_BY_PATH = new Map<string, string>([
  ["/dental-assisting-program", "2026-12-22"],
  ["/infection-control", "2026-12-22"],
  ["/dental-assisting-school", "2026-12-22"],
  ...localCities.map((city) => [localCityPath(city.slug), "2026-12-22"] as const),
]);

const SCHEDULE_BACKED_PATHS = new Set([
  "/",
  "/dental-assisting-program",
  "/dental-front-desk-program",
  "/bls-cpr-1",
  "/infection-control",
  "/radiation-safety",
  "/coronal-polish",
  "/sealants",
  "/rda-certification-courses",
  "/for-dental-offices",
  "/es/programa-de-asistente-dental",
  "/dental-assisting-school",
]);

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function canonicalPathFor(route: LiveRoute): string {
  // Prefer a clean alias (e.g. /bls-cpr-1) over the encoded original (/bls%2Fcpr-1).
  if (route.route.includes("%2F") && route.aliases.length > 0) {
    return route.aliases[0];
  }
  return route.route;
}

function maxIsoDate(a: string, b: string): string {
  return a >= b ? a : b;
}

const ARTICLE_LASTMOD_BY_PATH = new Map<string, string>([
  ...resourceArticles.map((article) => [resourceArticlePath(article.slug), article.dateModified] as const),
  ...spanishGuides.map((guide) => [spanishGuidePath(guide.slug), guide.dateModified] as const),
]);

const LATEST_ARTICLE_DATE = resourceArticles.reduce(
  (latest, article) => maxIsoDate(latest, article.dateModified),
  SITE_SEO_REFRESH_DATE,
);

function lastmodFor(path: string): string {
  const articleDate = ARTICLE_LASTMOD_BY_PATH.get(path);
  if (articleDate) return articleDate;
  if (path === "/resources") return LATEST_ARTICLE_DATE;
  const contentDate = maxIsoDate(CONTENT_UPDATED_BY_PATH.get(path) ?? SITE_SEO_REFRESH_DATE, SITE_SEO_REFRESH_DATE);
  if (SCHEDULE_BACKED_PATHS.has(path) || path.startsWith("/dental-assisting-school/")) {
    return maxIsoDate(COURSE_SCHEDULE_REVIEWED_ON, contentDate);
  }
  return contentDate;
}

export function GET() {
  const seen = new Set<string>();
  const entries: { lastmod: string; path: string }[] = [];

  for (const route of getPublicSitemapRoutes()) {
    const path = canonicalPathFor(route);
    if (seen.has(path)) continue;
    seen.add(path);
    entries.push({ lastmod: lastmodFor(path), path });
  }

  for (const route of [
    journeyRoute,
    reviewsRoute,
    frontOfficeRoute,
    newYearHubRoute,
    newYearFrontOfficeRoute,
    ...getResourceSitemapRoutes(),
    ...getLocalSeoSitemapRoutes(),
    ...getSeoLandingSitemapRoutes(),
    ...getSpanishGuideSitemapRoutes(),
  ]) {
    const path = canonicalPathFor(route);
    if (seen.has(path)) continue;
    seen.add(path);
    entries.push({ lastmod: lastmodFor(path), path });
  }

  const urls = entries
    .map(({ lastmod, path }) => {
      const loc = `${SITE_URL}${path === "/" ? "" : path}`;
      return `<url><loc>${escapeXml(loc)}</loc><lastmod>${escapeXml(lastmod)}</lastmod></url>`;
    })
    .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
      },
    },
  );
}
