# Release QA and Visual Baseline Triage

This repo ships through two GitHub Actions gates:

- `Release Gate` runs on pull requests and pushes to `main`.
- `Vercel Preview Verify` runs after successful Vercel deployment-status events.

Both gates install dependencies, install Playwright Chromium and Pillow, then run the same six Playwright suites (smoke, course-dates, interactions, parity-content, UX, parity-visual) against committed baselines. `Release Gate` additionally runs `lint` and `build` first via `pnpm test:release`; the preview gate runs only the suites via `pnpm test:preview`. Treat a green local run as useful evidence, but the GitHub run is the source of truth for release health.

## Gate Commands

Local production reproduction:

```bash
CI=true PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm test:release
```

Preview reproduction (`PREVIEW_URL` alone disables the local webserver; the script points `LOCAL_ORIGIN` at it):

```bash
PREVIEW_URL=https://example-preview.vercel.app pnpm test:preview
```

Production-domain smoke and content checks after a live deployment:

```bash
PLAYWRIGHT_NO_WEBSERVER=1 LOCAL_ORIGIN=https://www.rosevilledentalacademy.com pnpm test:smoke
PLAYWRIGHT_NO_WEBSERVER=1 LOCAL_ORIGIN=https://www.rosevilledentalacademy.com pnpm test:parity-content
```

Seasonal decoration layer (`lib/site-seasonal.ts`; pins the browser clock, so it runs the same in any month — every other suite opts out of the layer via `suppressSeasonalTheme` in `tests/support/qa-helpers.ts`; also a Release Gate step):

```bash
PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm test:seasonal
```

Visual parity only:

```bash
PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm test:parity-visual
```

Visual tolerance is intentionally stricter locally than in CI:

- local default: `50000` differing pixels
- CI default: `80000` differing pixels (see `VISUAL_DIFF_TOLERANCE` in `tests/live-parity.visual.spec.ts`)

Use the stricter local default before pushing baseline changes. It catches near-limit drift that CI would allow.

## Baseline Model

- `tests/baselines/live/content/` locks visible text, titles, statuses, links, button labels, input placeholders, and above-fold image URLs.
- `tests/baselines/live/visual/` locks screenshots for selected visual routes.
- `snapshot/live/manifest.json` registers 19 routes, each with a content baseline path, visual baseline paths, and visual masks. `/journey` is not in the manifest: `getContentBaseline()` resolves it through a filename fallback, and the refresh script does not re-capture it — update `tests/baselines/live/content/journey.json` by hand when its output intentionally changes.
- `tests/support/qa-routes.json` defines the QA route set and visual viewports.

Additive, non-mirrored routes are intentionally outside `qa-routes.json` so they cannot drift the committed baselines: the paid landing pages (`/lp/*`) and the `/resources/*` content hub (see [seo.md](seo.md)). New pages under those prefixes ship without a baseline refresh. Adding a link to any of them from the shared header/footer, however, does touch gated pages and requires the baseline-refresh flow in [Updating Content Baselines](#updating-content-baselines) (plus [Updating Visual Baselines](#updating-visual-baselines) if the layout shifts).

`snapshot/live/` is a migration and parity reference. It is not the current shared shell runtime and should not be treated as the long-term visual source of truth.

## Triage A Failed Visual Gate

1. Confirm GitHub auth and inspect the run.

```bash
gh auth status
gh run view <run-id> --repo enzo-prism/roseville-dental-academy --log-failed
```

2. Download artifacts when screenshots are needed.

```bash
rm -rf /tmp/rda-release-artifacts
mkdir -p /tmp/rda-release-artifacts
gh run download <run-id> --repo enzo-prism/roseville-dental-academy -D /tmp/rda-release-artifacts
```

3. Inspect the failing route summary and screenshots.

Look for:

- `test-results/qa/parity-visual.json`
- `*-visual-summary.json`
- `*-baseline.png`
- `*-local.png`
- `test-failed-1.png`

4. Decide whether the drift is intentional.

Usually safe to accept a visual baseline update only when:

- the changed section is an approved UI/content-layout change,
- `pnpm test:parity-content` passes,
- `pnpm test:ux` passes,
- diagnostics do not show blocking local resources, horizontal overflow, header overlap, or missing primary nav labels.

Usually fix code instead of accepting the screenshot when:

- copy, labels, titles, statuses, endpoints, or placeholders changed unexpectedly,
- the drift is caused by missing assets, lazy image placeholders, widget collision, broken nav, or layout overflow,
- only a third-party script, telemetry request, or transient masked widget moved.

The WhatsApp floating button is hidden in content/visual baselines (`tests/support/qa-helpers.ts`). Placement is covered by `pnpm test:interactions`: bottom-right on desktop, tablet, and mobile, clear of the header and footer copy, hidden while the mobile menu is open, and absent on paid landers. Do not remount an ElevenLabs chat widget.

Do not raise `VISUAL_DIFF_TOLERANCE` as the fix for an intentional page redesign. Refresh the affected baseline PNGs instead.

## Updating Content Baselines

Any change to `lib/course-schedule.ts`, course copy, shared header/footer links, or other visible page text drifts `tests/baselines/live/content/`. Refresh it in the same commit as the change. Skipping this is the single most common cause of a red gate, because the failure surfaces on `main` rather than in the branch that caused it.

`tests/live-parity.spec.ts` runs in serial mode, so it **stops at the first failing route and reports the other 19 as "did not run."** One reported failure does not mean one stale route. Refresh, re-run, and repeat until the suite is green — a schedule change usually drifts 8-11 routes, and a shared header/footer link change drifts all of them.

The failing test writes everything needed to accept the drift:

```bash
PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm test:parity-content
sed -n '1,40p' test-results/<failed-case>/<label>-body-diff.txt
```

Review the diff first. Accept it only when every change is one you intended; investigate instead when copy, titles, statuses, endpoints, or placeholders moved unexpectedly.

To accept, rewrite the baseline from `localSnapshot` in `<label>-content-summary.json`, mapping the snapshot keys onto the baseline keys:

| baseline key | `localSnapshot` key |
| --- | --- |
| `aboveFoldImages` | `visibleAboveFoldImages` |
| `buttons` | `visibleButtons` |
| `images` | `visibleImages` (captured for forensics; the comparison only checks `aboveFoldImages`) |
| `inputs` | `visibleInputs` |
| `links` | `visibleLinks` |
| `bodyText`, `status`, `title` | same name |

Use `localSnapshot` rather than re-deriving the values by hand — it is produced by the same `captureSnapshot()` normalization the comparison uses, so an accepted baseline matches on the next run.

After the suite is green, confirm the accepted diff touched only the fields you expected:

```bash
git diff -U0 tests/baselines/live/content/ | grep -oE '^[+-]  "[a-zA-Z]+"' | sort | uniq -c
```

A schedule or copy change should report `bodyText` only. Unexpected `status`, `title`, `inputs`, `buttons`, `links`, or `aboveFoldImages` entries mean something broke rather than drifted (the spec compares all of those fields).

Avoid `pnpm snapshot:refresh` for this. It re-captures from live production (`LIVE_ORIGIN`) and rewrites visual baselines too; it is for intentionally re-syncing the frozen mirror, not for accepting a local content change.

## Visual Capture Determinism

A visual diff is only meaningful if the capture is reproducible. Two timing hazards plus one systematic exclusion live in this app, and all three must be handled identically in `captureVisual` (`tests/support/qa-helpers.ts`) and `captureVisualBaseline` (`scripts/refresh-live-baselines.mjs`), or baselines and comparisons drift apart:

**Web fonts.** `next/font` self-hosts Noto Sans and Playfair Display. Until those faces apply, the metric-fallback face is in use, and it is wider than Noto Sans — wide enough to overflow the desktop nav onto a second row and push every section below it down ~57px. A capture taken during that window differs from a correctly-fonted one by six figures of pixels. It reproduces on cold caches and not on warm ones, so it fails in CI and passes locally. `waitForFontsReady()` blocks on `document.fonts.status === "loaded"` before capture.

**The homepage hero carousel.** It auto-advances every 7s, and `prepareFullPageForVisual` routinely takes longer than one tick, so `/` can be photographed on any slide. The `visualMasks` in `snapshot/live/manifest.json` do not cover it — they mask the retired GoDaddy review carousel on `/` plus TrustedSite and the retired ElevenLabs host selector on captured routes. The controller stops auto-advancing under `prefers-reduced-motion: reduce`, so `captureVisual` and `captureVisualBaseline` call `page.emulateMedia({ reducedMotion: "reduce" })` for the homepage only, pinning both home baselines to slide 1. Keep that pin when refreshing `home-desktop.png` / `home-mobile.png`.

**Systematic exclusions.** Course-review sections, the promo dialog, and the promo overlay are stripped from content captures and hidden from visual captures in both pipelines (see the additive selectors in `tests/support/qa-helpers.ts` and `scripts/refresh-live-baselines.mjs`). A refresh script that omits any of them bakes promo copy into baselines that the suites can never match.

## Updating Visual Baselines

For an intentional local page change, update only the affected visual PNGs.

First, expose the full visual drift set without stopping at the first failing route:

```bash
VISUAL_DIFF_TOLERANCE=999999999 PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm test:parity-visual
sed -n '1,220p' test-results/qa/parity-visual.json
```

Use that summary to identify every route and viewport that needs either a code fix or an accepted baseline update.

Run the failing visual case with the normal tolerance so Playwright writes artifacts:

```bash
PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm exec playwright test tests/live-parity.visual.spec.ts -g "visual parity home on desktop"
```

Then copy the accepted `*-local.png` artifact over the `baselinePath` listed in `*-visual-summary.json`.

Example:

```bash
cp test-results/<failed-case>/home-desktop-local.png tests/baselines/live/visual/home-desktop.png
```

Repeat for each affected route and viewport. Avoid broad `pnpm snapshot:refresh` unless the current live production site is intentionally being re-captured as the source reference.

After changing baselines, run:

```bash
pnpm lint
pnpm build
PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm test:parity-visual
CI=true PLAYWRIGHT_SERVER_MODE=prod LOCAL_ORIGIN=http://127.0.0.1:3100 pnpm test:release
```

After pushing, watch both GitHub workflows:

```bash
gh run list --repo enzo-prism/roseville-dental-academy --limit 8
gh run watch <run-id> --repo enzo-prism/roseville-dental-academy --exit-status --interval 30
```

For the full production push checklist, use [production-runbook.md](production-runbook.md).

### Capturing baselines on Linux (preferred for redesigns)

macOS renders text and images differently enough from the Linux CI runner that a Mac-captured PNG can differ from CI by six figures of pixels on a clean branch. For any change that redraws whole pages, capture on CI instead:

1. Open a pull request and add the `capture-visual-baselines` label (or run **Capture visual baselines** manually with `workflow_dispatch` on the branch). `.github/workflows/capture-visual-baselines.yml` builds the branch, starts it on `127.0.0.1:3100`, and runs `BASELINE_CAPTURE_ONLY=visual node scripts/refresh-live-baselines.mjs`.
2. Download the `visual-baselines` artifact: `gh run download <run-id> -n visual-baselines -D /tmp/visual-baselines`.
3. Review every PNG, copy them over `tests/baselines/live/visual/`, and delete any stale per-platform overrides in `tests/baselines/live/visual/linux/` (`getVisualBaseline` prefers `visual/<platform>/` when present).
4. Push; the Release Gate's visual stage now compares against Linux-native baselines.

All captures run with `reducedMotion: "reduce"` so scroll reveals are shown, count-ups/marquees hold still, clips stay on their poster frames, and the hero carousel stays on slide 1.

## 2026-10-21 Chairside Redesign Re-baseline

The October 2026 redesign replaced the GoDaddy-era snapshot pages with React pages (`components/academy/`), new fonts (Plus Jakarta Sans + Fraunces), light/dark themes, and scroll motion. Consequences for this gate:

- **Content baselines** (`tests/baselines/live/content/*.json`) were re-captured from a local production build with `BASELINE_CAPTURE_ONLY=content BASELINE_CAPTURE_ORIGIN=http://127.0.0.1:3100 node scripts/refresh-live-baselines.mjs`. They now guard the redesigned copy; refresh them in the same commit as any intended copy or schedule change.
- **Visual baselines** were re-captured on Linux through the capture workflow above, and the old `visual/linux/` overrides were removed.
- `waitForFontsReady()` now checks the `--font-jakarta-sans` / `--font-fraunces` variables, and the nav-font diagnostic expects Plus Jakarta Sans.
- Many interaction/smoke/UX assertions that encoded the old GoDaddy markup (`.widget-*`, `data-aid` hooks, exact radii, old column counts) were rewritten against the new markup; functional contracts (Formspree endpoints, hidden attribution fields, analytics privacy, WhatsApp FAB placement, seasonal gating, schedule truthfulness) are unchanged. `tests/redesign.spec.ts` adds coverage for the How-did-you-hear field, theming, `/reviews`, reduced motion, and overflow in both themes.

## Known 2026-07-31 Resolution

September 29 Meta-readiness follow-up: only the home desktop/mobile, infection-control desktop, and photos desktop visual baselines were refreshed after screenshot/trace review. Current self-hosted fonts and navigation metrics differ from the older baselines; course-page preselection is intentional. All images/fonts loaded, with no overflow or header overlap. Geometry checks now use instant scroll and rendered footer text ranges, and the analytics fixture follows the accepted-request snapshot contract. Visual tolerances and masks remain unchanged. Repeated production visual checks and the release suites validate these baselines.

`Release Gate` and `Vercel Preview Verify` were red on `main` across four consecutive pushes, ending at `1afe322` `Mark August 8 sealants course full`. Neither `110891c` nor `1afe322` refreshed the content baselines after changing `lib/course-schedule.ts` and the header BLS link, so `content parity home` failed and the serial suite reported the remaining 19 routes as "did not run."

Two drift classes were involved, both intentional:

- schedule text — BLS next-open-date `July 18` → `August 1`, sealants `August 8` → `September 12`, plus two new `Full` badges
- shared header link — `/bls%2Fcpr-1` → the clean `/bls-cpr-1` alias, which drifts every route because the header is on all of them

The fix refreshed 19 content baselines; only `bodyText` and the BLS `href` changed. Two takeaways now covered in [Updating Content Baselines](#updating-content-baselines): one reported failure in a serial suite is not one stale route, and a schedule edit is a page-output change that requires a baseline refresh in the same commit.

Clearing that failure then re-exposed an older one. `test:release` runs visual parity last, so while content parity was red the visual stage had not executed in CI since 2026-07-16. `visual parity home on desktop` and `photos on desktop` had been failing since 2026-07-15 at an unchanged magnitude — 125,138 / 158,683 differing pixels then, 125,194 / 160,715 after the July 31 content fix — confirming the drift was pre-existing rather than schedule-related. The trigger was `e0670b3`, which switched the nav from Playfair to Noto Sans 600 without refreshing those two baselines; the amplifier was the missing font barrier described in [Visual Capture Determinism](#visual-capture-determinism), which is why it failed only in CI. `waitForFontsReady()` addresses the amplifier. The carousel pin described in that section has since landed; as of September 2026 `visual parity home on desktop` remains red on `main` for a separate reason (the committed baseline predates current renders — triage per [Updating Visual Baselines](#updating-visual-baselines)), not carousel flakiness.

## Known 2026-05-26 Resolution

The push `Improve SEO, analytics, and Vercel deployment readiness` failed because the homepage visual baseline predated the approved `2026 Class Schedule` homepage section. The fix was commit `4045610`, `Refresh visual baselines for schedule updates`.

Baselines refreshed:

- `tests/baselines/live/visual/home-desktop.png`
- `tests/baselines/live/visual/home-mobile.png`
- `tests/baselines/live/visual/dental-assisting-program-desktop.png`
- `tests/baselines/live/visual/infection-control-desktop.png`

Verification after that fix:

- local `CI=true ... pnpm test:release`: passed
- GitHub `Release Gate`: passed
- GitHub `Vercel Preview Verify`: passed
- production homepage: 200, schedule present, GA4 and Vercel Analytics initialized, no horizontal overflow

CI installs Node.js `24` and pnpm `10.34.5`; `package.json` pins `node: 24.x` plus `pnpm@10.34.5`, and the Vercel project runtime is set to Node `24.x` in the dashboard (`vercel.json` carries no Node pin). Keep those aligned when either workflow is updated.

## Paid-media integrity gate

Release Gate also runs `pnpm test:attribution-db` and `pnpm test:attribution` after the six presentation suites. API-unavailable tests explicitly clear DATABASE_URL and sync/cron credentials. Meta lead flow tests are localhost-only and intercept third-party submissions/collectors; they are not a production Test Events check. See `docs/meta-ads-readiness.md`.

## Published schedule versus content baselines

Content parity compares stable copy, prices, approvals, navigation and assets. The narrowly scoped schedule fragments in `tests/support/content-parity-contract.json` are excluded by baseline capture and by comparison when `staticContentParity` is explicitly enabled. Other snapshot consumers, including smoke checks, keep the full date text. Course dates, full/open states, hero starts, form options and expired dates are instead checked against `/api/course-schedule-status` by `tests/course-dates.spec.ts` and the clock matrix. This prevents a legitimate dashboard publication or elapsed date from failing an old October text snapshot. Do not broaden these selectors to hide non-schedule content changes.

November 6, 2026: browser test and baseline-capture jobs are pinned to Ubuntu 24.04 so Playwright dependency support and screenshot rendering do not change when `ubuntu-latest` advances. Baseline capture and comparison must use the same OS.

November 6 SEO/AEO baseline acceptance: all 20 content cases pass after accepting the new footer links and program/Radiation Safety guidance. Ten desktop/mobile PNGs were captured on Linux in workflow run 42267352174 and visually reviewed, including program decision text, footer layout and homepage review stars. Existing calendar baselines, masks and tolerances are unchanged.

The final copy refinement was recaptured in Linux run 42269015840 at 41eec46; only Home and Dental Assisting Program desktop/mobile changed. All ten captures were reviewed and the four changed references accepted. The refined local content suite passes all 20 cases; the restored cached-logo branding contract passes the official-social-channel smoke case.

December 7, 2026 SEO & organic growth baseline acceptance: all 20 content baselines (including `/journey`) were refreshed and verified passing (`pnpm test:parity-content`, `pnpm test:smoke`, `pnpm test:course-dates`, `pnpm test:interactions`, `pnpm test:ux`, `pnpm test:seasonal`, `pnpm test:academy`). All ten desktop/mobile visual PNGs were captured on Ubuntu 24.04 in Linux run 47993416704 at `0a4832c` and visually reviewed (course FAQ accordions, prerequisite/guide cross-link cards, homepage hub links row, and updated footer copyright). Existing calendar baselines, masks, and tolerances are unchanged.

### December 11, 2026 · Responsive course discovery

Use `pnpm test:interactions --grep "Responsive course discovery"` for calendar filtering, editing a preselected inquiry, keyboard navigation, progress controls, changes to reduced motion and chat clearance. Also check 320×568 course facts with the actual floating button visible. Visual isolation suppresses that control. Use the live dashboard publication for a read-only final check of the active date, full labels and program links. The committed calendar is a deterministic test input.

The isolated enrollment pilot now reads the same rolling Infection Control dates as its fixture server. A static December 5 fixture had elapsed, which prevented the API suite from exercising a future hold. The normal server continues to read its bundled publication. Keep the public calendar and transactional fixtures separate.

Ten default Linux captures and two calendar-specific home captures were reviewed for the December release. See [capture provenance](../tests/baselines/live/visual/PROVENANCE.md) and the [calendar registry notes](../tests/baselines/live/visual/calendar/README.md). No tolerance or masking changes were needed.

The holiday mascot check records the hat's actual `animationstart` event after a press. The 700 ms animation can finish while Playwright inspects the face on a busy browser. The test still checks the expected animation name, four paths, replay and cleanup. For phone forms, check that the floating chat control yields to the inquiry card and comes back when the card leaves the viewport. The inline chat link stays available.

### December 22, 2026 · Design and UX review

`tests/form-and-menu-ux.spec.ts` runs with `pnpm test:interactions`. It covers the phone field cursor after a mid-number edit, typing without script errors, the sticky close button in the phone menu, a Courses click right after hover, scrolling that menu on short windows, and the home photo grid on phones.

Run a build with no upcoming class dates before a schedule gap: set `reviewedOn` in a scratch copy of `data/course-schedule.json` past the last date, never in the committed file. The home schedule should show "Ask admissions for upcoming dates." with an "Ask about dates" button to the request form.

The visual gate fails on three intended changes until their references are replaced: home desktop, home mobile and photos desktop. The home photo grid has no gap on phones, the six class photos fill three columns, and accents on ink bands use `brand-sky`. Take the replacements from the `visual-baselines` artifact of Linux run 51106139125 (captured at `d47e03d`), review them, and commit only those three PNGs. Do not raise the tolerance or commit renders from another machine.

Checked in Chromium and WebKitGTK. Firefox was not run.

### December 24, 2026 · Second design pass

`tests/redesign.spec.ts` ("layout consistency across page families") covers uncropped social posts, black video covers, the TikTok mark in dark mode, stranded instructor cards on tablets, the paid lander photo, and pill buttons on utility pages.

This pass changes the buttons, cards, footer and page layouts, so more visual references need replacing than the three listed above. Use the `visual-baselines` artifact from the Linux run on this pull request instead of run 51106139125, review each image, and commit only the intended ones.

Every route was checked for sideways scrolling and text contrast at 320, 390, 844 (landscape phone), 1024, 1280 and 2560 pixels wide, with dark mode at 390 and 1280. White text on the WhatsApp green button is the only contrast exception, by design contract.
