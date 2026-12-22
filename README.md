# Roseville Dental Academy

This repo is the production Next.js site for [rosevilledentalacademy.com](https://www.rosevilledentalacademy.com).

Since the October 2026 redesign ("Chairside", see `DESIGN.md`) the site is React-owned end to end:

- A photo-led design built around students in action, the instructor team, and real Google reviews, with light and dark mode (system default plus a header toggle), scroll motion, and a date-gated seasonal layer (Christmas, November 27 – December 31, 2026).
- React owns the shell (header with Courses mega menu, mobile sheet, footer, WhatsApp click-to-chat button) and every public page: home, course pages, instructors, photos, the `/reviews` page, contact, FAQs, journey, resources, and ad landers. There is no cookie banner and no ElevenLabs chat widget.
- Only the `/m/*` account screens still render sanitized GoDaddy snapshot HTML from `snapshot/live/`.
- All public lead forms share one form kit, including the required "How did you hear about us?" question.

Student payment development and activation gates are documented in [docs/student-payments.md](docs/student-payments.md).
Live checkout and outbound enrollment emails default to disabled. `pnpm test:student-enrollment`
runs the isolated pilot/student fixture suites; `pnpm preview:student-enrollment` opens a local synthetic preview after building.

## How It Works

- `app/[[...slug]]/page.tsx` renders public and utility routes through the App Router.
- `lib/live-route-data.ts` decorates `snapshot/live/manifest.json` into the typed route registry.
- For the responsive enrollment flow see [DESIGN.md](DESIGN.md#enrollment-on-small-screens). `components/academy/home/browse.tsx` handles scrollable cards and pause controls. `schedule-grid.tsx` filters the published calendar. The lead form keeps its existing field names and lets visitors change a preselected course. Run `pnpm test:interactions --grep "Responsive course discovery"` for focused coverage.
- `components/academy/` is the redesign: `home/home-page.tsx` (homepage sections), `pages/*` (instructors, photos, reviews, contact, FAQs), `form-kit.tsx` (floating fields, How-did-you-hear pills, progress, validation), `photo-lightbox.tsx`, `lazy-video.tsx`, `page-hero.tsx`, `theme-provider.tsx` / `theme-toggle.tsx`, and `motion-observer.tsx` (scroll reveals + count-ups).
- `components/site/live-*.tsx` is the shell (header, footer, shell wrapper), the course page, and the shared signup/contact forms.
- `app/academy.css` holds the design tokens (light + `.dark`) and all redesign styles; `app/globals.css` keeps Tailwind/shadcn setup, stacking variables, the WhatsApp FAB, lander/journey/resource styles, and the seasonal layer.
- `lib/academy-catalog.ts` (courses: prices, hours, DBC numbers, photos), `lib/academy-instructors.ts` (team + student quotes), `lib/how-heard.ts` (the How-did-you-hear options and field names), and `lib/reviews-route.ts` (`/reviews`).
- `components/site/whatsapp-fab.tsx` renders the global WhatsApp click-to-chat floating button (mounted once in `app/layout.tsx`, pinned bottom-right); `components/site/whatsapp-icon.tsx` holds the official WhatsApp logo glyph (sourced via svgl). The number, prefilled message, label, and pre-built `wa.me` link live in `siteContact` / `whatsAppUrl` in `lib/site-data.ts`. Inline "Message Us on WhatsApp" CTAs appear in the footer, contact section, and non-paid ad landing heroes. Paid Meta landers omit the floating button.
- `snapshot/live/html/*.html` contains frozen source pages; only the `/m/*` utility screens still render from them.
- `public/__live/` and `public/assets/live/` contain mirrored live assets.
- `tests/baselines/live/` contains committed content and visual baselines.
- `lib/site-seasonal.ts` + `components/site/seasonal-*.tsx` are the date-gated seasonal decoration layer (Christmas, November 27 – December 31 Pacific, with an advent / Christmas Eve and Day / New Year arc and day, dusk and night lighting; preview any date with `?season=christmas`). A `<head>` script switches it on and off by the academy's calendar day without a redeploy; rules live in the "Seasonal Layer" section of `DESIGN.md`, and `pnpm test:seasonal` covers it.
- `components/site/structured-data.tsx` emits all JSON-LD (Organization/LocalBusiness, WebSite, Course list, Course, Instructors, FAQ, Breadcrumb, Article). Google-sourced testimonials remain visible content but are intentionally omitted from review schema.
- `lib/resource-articles.ts` + `app/resources/**` (15 guides), `lib/local-seo-pages.ts` + `app/dental-assisting-school/**` (hub + 14 cities), and `lib/spanish-guides.ts` + `app/es/**` (Spanish program + 3 guides) power the organic search hubs. See [docs/seo.md](docs/seo.md).

## Design System

The code-facing visual contract lives in `DESIGN.md`.

For any UI, shell, styling, widget, navigation, or layout task:

1. Read `AGENTS.md`.
2. Read `DESIGN.md`.
3. Use `.agents/skills/ui-design-system/SKILL.md` for the repeatable UI workflow.
4. Prefer the `ac-*` primitives in `app/academy.css` (sections, headings, buttons, chips, cards, photos, reveals) and design tokens before creating new patterns. Check every change in light and dark mode and with reduced motion.

Design tooling:

```bash
pnpm design:lint
pnpm design:sync
pnpm design:check
```

`pnpm design:sync` exports:

- `generated/tailwind.theme.json`
- `generated/tokens.json`

## Local Development

Use Node.js `24.x` and pnpm `10.34.5`. `package.json` pins `node: 24.x` plus `pnpm@10.34.5`; both CI workflows install Node `24` and pnpm `10.34.5`, and the Vercel project runtime is set to Node `24.x` in the dashboard (`vercel.json` carries no Node pin).

Install and run the draft locally:

```bash
pnpm install
pnpm dev --hostname 127.0.0.1 --port 3000
```

To verify the production build locally:

```bash
pnpm build
pnpm start --hostname 127.0.0.1 --port 3000
```

## Snapshot Refresh

Refresh the frozen snapshot and committed baselines from the current live production site:

```bash
pnpm snapshot:refresh
```

This updates:

- `snapshot/live/html/`
- `snapshot/live/assets.json`
- `snapshot/live/manifest.json` (regenerated timestamps/route entries)
- `public/__live/`
- `tests/baselines/live/content/`
- `tests/baselines/live/visual/`
- `tests/baselines/live/refresh-summary.json`

The baseline step iterates the 19 routes in `snapshot/live/manifest.json`; `/journey` resolves via a filename fallback in `tests/support/qa-helpers.ts` and is not re-captured, so refresh it by hand if its output intentionally changes.

Use this intentionally when the live site changes. Normal QA compares against committed baselines and does not hit live production in real time.

## Course Approval Sources

Course approval details, Dental Board of California source links, and provider-number copy rules live in [docs/course-approvals.md](docs/course-approvals.md).
Check that document before editing regulatory, prerequisite, or course-provider claims.

## SEO And Structured Data

Organic-search surfaces — JSON-LD structured data, metadata/canonicals, the sitemap/robots/llms.txt trio, the `/resources` content hub, and image performance — are documented in [docs/seo.md](docs/seo.md).

Highlights:

- Review markup: Organization and Course schemas intentionally omit Google-sourced ratings/reviews to avoid self-serving or cross-site review markup. Visible testimonials remain unchanged.
- `/resources` content hub: add a `ResourceArticle` to `lib/resource-articles.ts` and the guide prerenders, joins the sitemap and `llms.txt`, and gets Article + FAQ + Breadcrumb schema automatically. Like `/lp/*`, these routes are outside the parity baselines, so they never require a baseline refresh — but both prefixes are still covered by `test:smoke` and `test:course-dates` assertions.
- Image loading: `promoteLazyImages` in `lib/live-route-data.ts` adds `decoding="async"` to snapshot images and `loading="lazy"` to all but the LCP image.

## QA Commands

The `pnpm test:*` suites use Playwright and require the browser to be installed once per machine:

```bash
pnpm exec playwright install chromium
```

- `pnpm lint`: ESLint across app, components, lib, tests, and config.
- `pnpm build`: production Next.js build.
- `pnpm test:smoke`: route/status/title sanity checks on localhost.
- `pnpm test:course-dates`: the authoritative class-schedule gate — reviewed cutoff, available/next dates per course, homepage schedule cards, per-route date copy, and `llms.txt`.
- `pnpm test:interactions`: nav, contact, forms (including phone cursor and typing checks), attribution persistence, analytics events, and widget behavior. (There is no newsletter feature and no cookie banner; the suite asserts the banner is absent.)
- `pnpm test:parity-content`: visible content parity against committed baselines.
- `pnpm test:ux`: overflow, header, placeholder image, console, and runtime stability checks.
- `pnpm test:parity-visual`: visual regression checks against committed screenshots.
- `pnpm test:parity`: content plus visual parity in one command.
- `pnpm test:design`: UX stability plus visual parity.
- `pnpm test:attribution`: attribution API, browser, Meta form flow, and database integrity regressions against localhost (also in Release Gate CI).
- `pnpm test:attribution-db`: ledger migrations and triggers in an isolated in-memory Postgres (also in Release Gate CI; see `db/README.md`).
- `pnpm test:release`: `lint` + `build`, then parity-visual, smoke, course-dates, interactions, parity-content, and UX against a local production server (`pnpm start` on port 3100 by default).
- `pnpm test:preview`: the same six suites against a Vercel preview (`PREVIEW_URL` is required, no webserver is started, no lint/build).
- `pnpm test:student-enrollment`: isolated Infection Control student checkout, roster, and confirmation-outbox fixtures (PGlite + mocked Stripe; live payments stay off).

Changing course dates or any visible page copy drifts the committed content baselines and must be
refreshed in the same commit; see
[docs/release-qa.md](docs/release-qa.md#updating-content-baselines). For the class-schedule data
itself, follow [docs/course-approvals.md](docs/course-approvals.md#marking-a-class-date-full) — some
dates share a course list, so a careless edit closes courses on unrelated dates.

## Analytics And Pixels

The analytics and paid-media event contract lives in [docs/analytics.md](docs/analytics.md).
Current sitewide tracking includes GA4, Vercel Analytics, Hotjar, and Meta Pixel.
Pixel components live under `components/site/*-analytics.tsx` and `components/site/*-pixel.tsx`,
with public-route mounting handled in `app/layout.tsx`. Private student jobs and the staff test-enrollment pilot suppress all marketing/analytics widgets, use full-document navigation across the public/private boundary, and return no-store/noindex/no-referrer headers.

WhatsApp click-to-chat clicks are tracked through the document-level delegation in
`components/site/interaction-analytics.tsx` (keyed on `data-rda-whatsapp`): they fire a
Vercel `contact_action`, a GA `whatsapp_click`, and a Meta Pixel `Contact` event, mirroring
the existing `tel:`/`mailto:` contact actions. The WhatsApp UI is icon-only/label-stripped and
excluded from the content and visual QA baselines;
course-review sections and the promo dialog/overlay are excluded as well
(see `tests/support/qa-helpers.ts` and `scripts/refresh-live-baselines.mjs`), so adding to
those surfaces does not require a baseline refresh.

Paid social landing pages live under `/lp/*` and are intentionally noindex:

- `/lp/dental-assisting-student-story`
- `/lp/dental-assisting-enroll`
- `/lp/dental-assisting-tiktok`
- `/lp/infection-control-office-awareness`
- `/lp/infection-control-office-compliance`
- `/lp/coronal-polish-office-awareness`
- `/lp/coronal-sealants-renewal`
- `/lp/rda-renewal-ready`
- `/lp/pit-fissure-sealants-rda`

Use UTMs for ad attribution, for example:
`/lp/dental-assisting-student-story?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=dental_assisting_testimonial&utm_id={{campaign.id}}&utm_source_platform=meta_ads&utm_content=student_video_{{ad.id}}`.

Current dedicated Meta landing-page examples:

- `/lp/dental-assisting-enroll?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=dental_assisting_enrollment&utm_id={{campaign.id}}&utm_source_platform=meta_ads&utm_content=student_story_{{ad.id}}`
- `/lp/coronal-sealants-renewal?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=coronal_sealants_renewal&utm_id={{campaign.id}}&utm_source_platform=meta_ads&utm_content=renewal_ready_original_copy_{{ad.id}}`

Live Saturday Academy ads already use `/lp/dental-assisting-enroll` with `utm_campaign=saturday_academy_sep12` and `utm_content` prefixes `static_photo_`, `tiktok_video_`, or `static_type_` plus the Meta ad id. Do not change those destinations or rewrite the tags to `student_story_`. The site parses that trailing id into hidden `ad_id` and stamps first-touch values onto both `mpqgyjjg` (enroll) and `xzdkgaeg` (course-info).

These routes submit to dedicated Formspree inboxes and capture UTMs plus supported ad click IDs such as `fbclid`. See [docs/analytics.md](docs/analytics.md) for the route-to-inbox map and the local-only, read-only reporting workflow.

The lead runtime keeps separate 90-day first-touch and conversion-touch records, with session-only fallback when browser privacy signals restrict durable storage. Accepted requests use one browser-generated `lead_event_id` across browser events, pass it as Meta's `eventID`, and send a PII-free best-effort receipt to the private attribution ledger. This browser ID is not the immutable Formspree submission `_id`: authenticated reconciliation later establishes canonical identity as `form_id:_id` and verifies the browser receipt. See [docs/analytics.md](docs/analytics.md) for the field, consent, privacy, and reconciliation contracts.

ChatGPT Ads measurement requires `NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID` and explicit consent.
Its SDK runs in an opaque, empty frame so automatic advanced matching cannot read student
forms. Accepted Formspree requests retain the existing `lead_event_id` as OpenAI's
`event_id`; native `oppref` is stored for up to 30 days after consent. Unknown consent,
GPC, DNT and withdrawal block measurement. No OpenAI page-view event is sent. See
[the measurement contract](docs/analytics.md#chatgpt-ads-measurement-pixel) and run
`pnpm test:openai` before release.

Use `/lp/dental-assisting-tiktok?utm_source=tiktok&utm_medium=paid_social&utm_campaign=dental_assisting_tiktok&utm_content=video_01` for TikTok Dental Assisting Program ads.

Important env vars:

- `SITE_URL`: canonical production URL used for metadata, sitemap, and robots.
- `LOCAL_ORIGIN`: override localhost target for QA.
- `PREVIEW_URL`: target a deployed preview instead of local webserver startup.
- `BASELINE_DIR`: alternate baseline location; defaults to `tests/baselines/live`.
- `NEXT_PUBLIC_META_PIXEL_ID`: optional override for the Meta Pixel ID.
- `NEXT_PUBLIC_META_SECONDARY_PIXEL_ID`: optional second Meta Pixel. Unset keeps today's single-pixel bootstrap. The intended Infection Control ads dataset is `2267802987317047`; do not hardcode it as a default. CAPI stays tied to the primary pixel. See [docs/meta-ads-readiness.md](docs/meta-ads-readiness.md).
- `NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID`: required public ChatGPT Ads Pixel ID; unset disables measurement.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`: optional override for the GA4 measurement ID.
- `NEXT_PUBLIC_GOOGLE_ADS_ID`: optional override for the Google Ads (`AW-`) ID used by the shared gtag config.
- `NEXT_PUBLIC_HOTJAR_SITE_ID`: optional override for the Hotjar site ID.
- `NEXT_PUBLIC_HOTJAR_VERSION`: optional override for the Hotjar snippet version.
- `LIVE_ORIGIN`: production origin used by snapshot/baseline capture; defaults to the live site.
- `VISUAL_DIFF_TOLERANCE`: differing-pixel budget for visual parity (defaults: 50000 local, 80000 in CI).
- `NEXT_PUBLIC_FORMSPREE_INFECTION_CONTROL_AD_ENDPOINT`: optional dedicated endpoint for the Infection Control office-compliance landing page; otherwise it uses the shared inbox.
- `NEXT_PUBLIC_FORMSPREE_DENTAL_ASSISTING_TIKTOK_ENDPOINT`: optional dedicated endpoint for the Dental Assisting TikTok landing page; otherwise it uses the shared inbox.

Formspree read-only reporting credentials are operational secrets, not website environment variables. Keep them outside this repository and Vercel.

## CI And Preview Verification

- `.github/workflows/release-gate.yml` runs the local production gate on pull requests and pushes to `main`. The required `release-gate` job starts `postgres:17` only for the `pnpm test:student-enrollment-locks` step so the Playwright suites do not share that service.
- `pnpm test:student-enrollment-locks` prints `student-enrollment-locks: N passed` after the real-Postgres seat/lock proofs.
- `.github/workflows/vercel-preview-verify.yml` runs smoke, course-dates, interactions, parity, UX, and visual checks against successful Vercel preview deployment URLs.
- Both workflows upload Playwright/test artifacts on failure.
- Release QA and visual-baseline triage are documented in [docs/release-qa.md](docs/release-qa.md).

Visual parity failures should be triaged from the uploaded artifacts before changing code or baselines. If a visual drift is intentional, content parity and UX stability should pass first, then only the affected baseline PNGs should be refreshed. Do not raise the visual tolerance to approve an intentional redesign.

## Deployment Notes

- Default canonical host comes from `SITE_URL` and falls back to `https://www.rosevilledentalacademy.com`.
- `vercel.json` keeps encoded-path redirects for source-compatible entry points.
- GoDaddy commerce/member backends are not rebuilt here; member/auth pages stay static/noindex utility screens unless a real backend is chosen later.
- Production deployment and post-deploy verification steps live in [docs/production-runbook.md](docs/production-runbook.md).

Meta launch tracking parameters, privacy limits, migration order and live checks: [docs/meta-ads-readiness.md](docs/meta-ads-readiness.md).

## Approved academy policy and private tools

The September 30 cancellation policy is centralized in `lib/academy-policies.ts`, published at `/cancellation-policy`, and shared by course notices, the footer, FAQs, and test checkout. Clinical instructions for Radiation Safety, Coronal Polish, and Sealants share `components/site/clinical-requirements.tsx`.

The private student/alumni board is documented in [docs/student-jobs.md](docs/student-jobs.md). The separate staff-only, Stripe TEST enrollment pilot is documented in [docs/enrollment-pilot.md](docs/enrollment-pilot.md). Neither private route is in the sitemap. No real-payment launch is enabled by this release.

For these changes, also run `pnpm exec playwright test tests/policy-clinicals.spec.ts tests/student-jobs.spec.ts tests/private-routes.spec.ts tests/rda-release.spec.ts tests/enrollment*.spec.ts` against a configured production-mode local server. Authentication checks need matching test-process passwords; skipped authentication tests are not evidence of configured access. Never place passwords or Stripe keys in committed files.
