# SEO and Structured Data

This document describes the organic-search surfaces of the site: structured data,
metadata, the sitemap/robots/llms.txt trio, the `/resources` content hub, and image
performance. Read it before changing schema, canonical/robots behavior, the sitemap,
or adding indexable content.

## SEO surfaces at a glance

| Surface | Source | Notes |
| --- | --- | --- |
| Page metadata (title, description, canonical, OG/Twitter, robots) | `lib/site-metadata.ts` (`buildPageMetadata`) | Per-route; canonical prefers a clean alias over encoded-slash routes. |
| Global JSON-LD (Organization/LocalBusiness + WebSite) | `components/site/structured-data.tsx` (`GlobalStructuredData`, mounted in `app/layout.tsx`) | Includes NAP, geo, hours, and `sameAs`. |
| Per-route JSON-LD (Course list, Course, FAQ, Breadcrumb, Article) | `components/site/structured-data.tsx` | Emitted by the route that needs it. |
| Sitemap | `app/sitemap.xml/route.ts` (index) → `app/sitemap.website.xml/route.ts` (urls) | `force-static`. Public, indexable routes with `<lastmod>` timestamps; excludes noindex routes and mirrored social feeds. |
| Robots | `app/robots.txt/route.ts` | Disallows utility paths; explicitly allows named AI crawlers. |
| LLM discovery | `app/llms.txt/route.ts` | Human-readable index of programs, guides, Spanish guides, areas served, and contact info for AI search. |
| Content hub | `lib/resource-articles.ts` + `app/resources/**` | 15 indexable informational, certification, front-desk, and comparison guides (see below). |
| Local SEO & Spanish landers | `lib/local-seo-pages.ts`, `lib/seo-landing-pages.ts`, `lib/spanish-guides.ts` + `app/dental-assisting-school/**`, `app/for-dental-offices`, `app/rda-certification-courses`, `app/es/**` | City hub + 14 Sacramento/Placer/Sutter city pages, dental-office IC page, RDA path, Spanish DA page + 3 Spanish guides. |

## Structured data (JSON-LD)

All JSON-LD is centralized in `components/site/structured-data.tsx` and rendered via the
shared `StructuredDataScript` helper (escapes `<` as `\\u003c`).

- **Organization / LocalBusiness** (`buildOrganizationData`) — `EducationalOrganization` +
  `LocalBusiness` with `@id` `${siteUrl}#organization`, address, geo, opening hours, and `sameAs`.
- **WebSite** (`buildWebsiteData`).
- **Course list** (`CourseListStructuredData`) — homepage `ItemList` linking the six course
  detail pages with unique canonical URLs.
- **Course** (`CourseStructuredData`) — one per course path in `COURSE_SCHEMA_BY_PATH`, with
  `hasCourseInstance` emitted only when upcoming *open* dates exist (sold-out/`full` instances and empty arrays are omitted),
  `offers`, and provider codes.
- **Instructors** (`InstructorsStructuredData`) — `ItemList` of `Person` entries on `/meet-the-instructors`, linked to `${siteUrl}#organization`.
- **FAQPage** (`FaqStructuredData` for `/faqs-1`, built from `studentFaqHighlights` so the markup mirrors the visible FAQ cards; `FaqListStructuredData` for all 7 commercial course pages via `lib/course-seo-data.ts` + `frontOfficeProgram.faqs`, local SEO landers, and Spanish guides; `ResourceArticleStructuredData` for guide FAQs). Do not point it at `faqItems`, whose questions are not rendered on the live page.
- **BreadcrumbList** (`BreadcrumbStructuredData`).
- **Article** (`ResourceArticleStructuredData` and `SpanishGuideStructuredData`) — one per `/resources/*` and `/es/*` guide.

### Ratings and reviews (guideline rationale)

Organization- and Course-level rating markup is intentionally omitted because the testimonials
originate on Google, and Google does not support self-serving or cross-site aggregated review
snippets. The visible homepage summary links to the complete Google listing without embedding
every hidden review in the page payload. Course testimonials remain visible page content but are
not represented as review schema.

When reviews change, update the review rows in `lib/site-data.ts`. Validate with Google's Rich
Results Test after any schema change.

## Metadata and canonicals

`buildPageMetadata` (`lib/site-metadata.ts`) produces the `Metadata` object for every route:
title, description, canonical (`alternates.canonical`), `robots` (index/follow driven by the
route's `noindex`), OpenGraph, Twitter card, and a default OG image from `app/opengraph-image.tsx`.
Encoded-slash routes (e.g. `/bls%2Fcpr-1`) emit their clean alias (`/bls-cpr-1`) as canonical.

Reciprocal `hreflang` pairs (`en-US`, `es-US`, `x-default`) live in `HREFLANG_ALTERNATES` inside `lib/site-metadata.ts`:
- `/dental-assisting-program` ↔ `/es/programa-de-asistente-dental`
- `/resources/how-to-become-a-dental-assistant-in-california` ↔ `/es/como-ser-asistente-dental-en-california`
- `/resources/how-to-get-dental-xray-certified-california` ↔ `/es/certificacion-rayos-x-dental-california`
- `/resources/dental-assistant-salary-sacramento` ↔ `/es/cuanto-gana-un-asistente-dental-en-sacramento`

Spanish routes set `openGraph.locale` to `es_US` and `lang="es"` on `<main>`; the document `<html lang>` stays `en`. Spanish pages do not claim that classes or staff are in Spanish.

## Sitemap, robots, llms.txt

- **Sitemap** — `app/sitemap.website.xml/route.ts` collects public routes from
  `getPublicSitemapRoutes()`, the synthetic `journeyRoute`, reviews/cancellation routes,
  `getResourceSitemapRoutes()`, `getLocalSeoSitemapRoutes()`, `getSeoLandingSitemapRoutes()`, and the
  social channel pages. Noindex (`/lp/*`, `/m/*`, utility) routes are excluded. Priorities are set
  in `priorityFor`.
- **Robots** — `app/robots.txt/route.ts` disallows `/m/`, resume-portal, `/g/api/`, and `/markup/`
  for both the wildcard group and explicitly named AI crawlers.
- **llms.txt** — `app/llms.txt/route.ts` is a curated, human-readable index. The Guides section is
  generated from `resourceArticles`, so new guides appear automatically.

## Content hub (`/resources`)

The content hub targets top-of-funnel informational and local intent (how to become a dental
assistant in California, cost, timeline, RDA vs DA, Sacramento-area pay, and the 8-hour Infection
Control requirement for dental offices) and links down to the
commercial course pages. It is a data-driven engine modeled on `lib/journey-roadmap-data.ts`.

**Files:**

- `lib/resource-articles.ts` — the article data model, the seed articles, and synthetic `LiveRoute`
  builders (`resourceHubRoute`, `resourceRouteForArticle`, `getResourceSitemapRoutes`).
- `app/resources/page.tsx` — the hub index (`ResourceHubPage`).
- `app/resources/[slug]/page.tsx` — one prerendered page per article (`generateStaticParams`),
  with Article + FAQ + Breadcrumb JSON-LD.
- `components/site/resource-hub-page.tsx` and `components/site/resource-article-page.tsx` — the
  render layer (server components; FAQ uses native `<details>` so answers are crawlable without JS).

**To add a new guide:**

1. Append a `ResourceArticle` object to `resourceArticles` in `lib/resource-articles.ts` (unique
   `slug`, `title`, `h1`, `description`, `datePublished`/`dateModified`, `heroImage`, sections,
   `faqs`, `relatedCourses`, `relatedSlugs`).
2. That is it — the page prerenders, joins the sitemap and `llms.txt`, and gets full schema
   automatically. Cross-link it from a sibling article's `relatedSlugs`.
3. Keep content genuinely useful and grounded (real course facts + Dental Board sources). Avoid
   thin, near-duplicate "doorway" pages, which Google penalizes.

**Gating:** `/resources/*` (like `/lp/*`) is **not** listed in `tests/support/qa-routes.json`, so new
guides cannot drift the content/visual baselines and no baseline refresh is required.

## Local SEO landers

React-owned indexable pages that sit beside the snapshot catch-all (`app/[[...slug]]/page.tsx`).
Explicit `app/` routes win, so these paths are not shadowed.

| Path | Purpose |
| --- | --- |
| `/dental-assisting-school` | Hub for Sacramento-area commute pages |
| `/dental-assisting-school/{city}` | 14 city pages, listed in `lib/local-seo-pages.ts` |
| `/for-dental-offices` | 8-hour Infection Control course option for office teams |
| `/rda-certification-courses` | Five Board-approved / BLS courses in recommended order |
| `/es/programa-de-asistente-dental` | Spanish summary of the 9-week program |

Copy and measured drive times live in `lib/local-seo-pages.ts` and `lib/seo-landing-pages.ts`.
Prices come from `programCards` / `academy-catalog`; class dates come from `lib/course-schedule`.
They are in the website sitemap and `llms.txt`. As of November 6, the shared header links to Spanish and dental-office training, and the footer links to those pages plus the school hub. Program and resource pages provide contextual links. Shared-shell content baselines are refreshed with deliberate navigation changes.

## Image performance (Core Web Vitals)

The frozen GoDaddy snapshots ship images without native loading hints. `promoteLazyImages` in
`lib/live-route-data.ts` restores them during body sanitization:

- Every snapshot `<img>` gets `decoding="async"`.
- Every snapshot `<img>` except the first gets `loading="lazy"` (the first is kept eager as the
  likely LCP element; the homepage hero is injected separately with its own `eager` /
  `fetchpriority` hints via `replaceHomepageHero`).

These are invisible attribute-only changes, so they do not affect content or visual parity — the
visual suite scrolls the full page before capturing, so lazy images still load for the comparison.

## Resource discovery

The Resources hub is linked in the shared footer. Individual guides link to relevant approved courses, current dates, and program information. Follow `docs/release-qa.md` for accepting deliberate shared-shell changes; do not hide navigation from parity checks.

## October 29 local-page release review

The city, office, course-path, and Spanish pages retain the current academy tuition and schedule sources. Unconfirmed CEREC/CT/Nomad equipment statements and new down-payment/weekly-payment prose are omitted; admissions confirms payment arrangements. The Spanish page labels and links the approved English cancellation summary rather than presenting an unapproved policy translation. It does not claim Spanish-language classes or staff. The sitemap keeps the already-live dental front desk inquiry page.

The new office and course-path pages describe the academy’s approved 8-hour Infection Control offering without saying it is the only qualifying pathway. Employers are directed to verify current Dental Board requirements for the individual assistant; the September 2026 SB 1311 change makes the former blanket 8-hour claim inappropriate.


## November 6, 2026 SEO/AEO release

The header and footer now expose the existing Spanish program and dental-office training pages; the footer also exposes the school/location hub. Course pages include a decision guide for the entry-level DA program and Radiation Safety, with Board references and explicit distinctions between course completion, RDA licensure, and patient X-rays. The program title/H1 describes training in Roseville. No new approval, clinical eligibility, employment outcome, fee or schedule was invented. `CourseDecisionGuide` derives price/duration from the approved academy catalog. Resource articles link directly to relevant course cards with catalog facts and the approved next available date.

Repeated Instagram logos now use one cacheable, same-origin SVG asset. Homepage review stars share one SVG definition. Compared with the same main-branch production build, decoded HTML fell from 728,009 to 582,004 bytes on Home (20.1%) and from 996,360 to 424,814 on Instagram (57.4%). This measures HTML payload, not a field Core Web Vitals improvement. Posts, captions and review text are preserved.

The canonical apex redirect was changed through the Vercel domain API to permanent 308, read back, and tested with campaign parameters intact. Existing www canonicals and sitemap remain authoritative. Search Console owner access was verified for the native Google identity. October 7–November 3 data: 716 clicks and 31,130 impressions; this is a pre-release baseline, not an outcome.

FAQ markup describes visible answers; it does not guarantee rich results or AI citations. Evaluate retrieval with a dated set of local school, DA/RDA, tuition, duration and Radiation Safety queries, recording engine, locale, prompt, cited URL and answer accuracy. Compare admissions leads and enrolled students separately from clicks and booking starts.

Remaining externally dependent work: admissions confirmation of any unpublished cost inclusions, original clinician/instructor media with usage rights, Google Business Profile reconciliation through an authorized account, and downstream enrollment reporting. Do not start payment/email operations that are held in the operational runbook.

Content review found conflicting legacy lecture-format statements (online versus all lectures in person). Until admissions confirms delivery for the 9-week clinical DA program, public copy describes lectures/coursework and verified in-person chairside training without promising either lecture mode. The separate front-desk course retains its confirmed Zoom/Saturday format.

## December 7, 2026 SEO & organic growth release

- **Structured data & sitemap:** `CourseStructuredData` now omits `hasCourseInstance` when no open upcoming dates exist (avoiding invalid empty `[]` arrays in Rich Results between cohorts). Added `InstructorsStructuredData` (`Person` `ItemList` on `/meet-the-instructors`), `FAQPage` JSON-LD on all 7 commercial course pages (`lib/course-seo-data.ts` + `/dental-front-desk-program`), and `Article` + `FAQPage` schema on the 3 new Spanish guides. `app/sitemap.website.xml/route.ts` now emits accurate `<lastmod>` timestamps and removes mirrored social feed routes (`/facebook`, `/instagram`, `/tiktok`) and `/cancellation-policy` from the sitemap while keeping those pages live and navigable.
- **SSR crawlability & internal linking:** Added an accessible `sr-only` SSR course/resource directory nav inside `<header>` (`components/site/live-header.tsx`) so crawlers discover all 7 courses and SEO hubs in initial header HTML even while Radix `NavigationMenu` panels are closed. Added prerequisite/next-step course links and guide links on every course page (`components/site/live-course-page.tsx`), regional/guide hub links in the homepage Dental Board section, course links in `/journey` and `/faqs-1`, and Spanish guide cross-links on `/es/programa-de-asistente-dental`.
- **Title, description & H1 CTR upgrades:** Shortened truncated titles and meta descriptions across `/`, standalone certification courses, `/dental-front-desk-program`, `/reviews`, and `/resources/*` (leading with "Dental X-Ray" on `/radiation-safety`, "$85" on `/bls-cpr-1`, and 2027 freshness on guides). Updated H1s on `/radiation-safety` and `/dental-front-desk-program` for clearer search-intent alignment and updated the footer copyright brand to `Roseville Dental Academy`.
- **Content & local expansion:** Added 8 grounded resource guides to `lib/resource-articles.ts` (bringing `/resources` to 15 guides across Dental Front Desk, Dental X-Ray X1036, Coronal Polish/Sealants, Dental Practice Act, BLS/CPR, and 9-week vs. community college comparison), 3 Spanish guides under `/es/[slug]` (`lib/spanish-guides.ts`) with reciprocal `hreflang`, and 8 OSRM-measured city pages in `lib/local-seo-pages.ts` (Granite Bay, Antelope, Orangevale, Fair Oaks, Carmichael, Rancho Cordova, Natomas, Yuba City — 14 cities total).
- **HTML/SVG payload trim:** Deduplicated repeated path strings inside `InstagramBrandLogo` (`components/site/social-brand-logo.tsx`) and `GarlandBulbs` (`components/site/seasonal/christmas-lights.tsx`) using SVG `<defs>` + `<use>`, reducing decoded HTML on `/` from ~636 KB to ~615 KB even after adding SSR header links and homepage hub links.
- **Remaining external items (outside repo):** Publishing Q1 2027 cohort dates in the RDA Dashboard Class dates editor, Google Business Profile Products/Services & Posts, third-party Yelp/Facebook review diversification, and verifying canonical URLs on Dental Board of California `.ca.gov` provider PDFs and local partner directories.

## December 22, 2026 SEO & AEO release

- **Baseline (Search Console, November 23–December 20):** 688 clicks, 39.4K impressions, 1.7% CTR, average position 13.4. Google's AI features report shows 125 clicks from 8.05K impressions. Guides had the widest gap: how-long 4,417 impressions/15 clicks, become-DA 9,779/41, cost 3,248/16, RDA vs. DA 2,899/5, salary 1,626/7, certificates vs. renewal 782/0. These are pre-release numbers, not results.
- **Answer-first guides:** Those six guides now open with a direct answer, use question headings and carry official figures. `ResourceArticleSection` gained optional `steps` (ordered list), `table` (captioned, with row and column headers, scrolls inside its own card) and `links` (contextual next steps). Course prices and hours in tables come from `lib/academy-catalog.ts`.
- **New guide:** `/resources/how-to-get-rda-license-california` covers the Board's seven pathways, required courses, fee and exam. It says the 9-week program does not by itself qualify a student for the license. `/journey` stays the step-by-step roadmap.
- **Renewal intent:** `/resources/course-certificates-vs-rda-license-renewal-california` keeps its URL and is retitled around RDA license renewal, because that is what people search.
- **Pay figures:** The English and Spanish salary guides use BLS May 2025 wage data. The figures cover all experience levels, licensed and unlicensed, so never present them as starting pay. The homepage and FAQ still carry the academy's own "$18–$22" starting-pay line.
- **"Dental assistant school" wording:** Searchers say "dental assistant", so the program H1, the school hub and the city titles and H1s use it. The Infection Control title now names the course, audience and price.
- **City pages:** Search Console listed city pages as discovered but never crawled. The program page now links to all 14, and the pay guide links to three.
- **Sitemap:** `CONTENT_UPDATED_BY_PATH` moves `lastmod` only for pages whose content changed. Add to it instead of raising the site-wide date.
- **Yearly review:** Re-check Dental Board fees and pathways, and BLS wages, against each guide's "Official sources" before updating `dateModified`.
