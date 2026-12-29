# Visual parity references

All PNGs here were captured on Linux (GitHub Actions `ubuntu-latest`, Playwright 1.59.0 / Chromium 147) by
`.github/workflows/capture-visual-baselines.yml` from the production build of the 2026-10-21 "Chairside" redesign
(PR #53), with reduced motion, the seasonal layer off, and the site promo suppressed. They match the Release Gate's
Linux runner; macOS renders differ by large pixel counts, so recapture through the workflow rather than locally.
See docs/release-qa.md ("Capturing baselines on Linux").

Home desktop and mobile references were refreshed for the front desk program
link in PR #65, using Linux capture run 40638954068 at commit 0c9a47b. The new
section was inspected at both widths; all other route images are unchanged.

Home and Photos desktop/mobile references were refreshed for the class-media
sections and mobile swipe shelves in PR #63, using Linux capture run
40949227493 at commit 134be1ec18e93298889fe6ae68ff2aa49a2abd7f. Images were
reviewed at both widths; the staff milestone photo and new doctor-name highlight
are excluded. All other route images are unchanged.

Infection Control desktop and mobile references were refreshed for the
role-specific training-options wording in PR #70, using Linux capture run
40949860075 at reviewed source commit 9d26b89c4b561c954fe12385bfec240be91b703a.
Both complete page images and the notice at desktop/mobile widths were
inspected. Other route images were not replaced. The workflow used the same
reduced-motion, seasonal, promo, and floating-widget isolation as above.

The Home desktop reference was refreshed for the Dental Front Desk /
Receptionist course card in PR #77, using Linux capture run 41652154026 at
the PR's head commit 90eb7208f4d28582d7a0777e63dc1d0d38dee0e3. The course grid
now shows six cards in two rows; the rest of the page only moves down to make
room. Home mobile still passes against its existing reference and was not
replaced. All other route images are unchanged.

Dental Assisting Program, Home, Infection Control, Member login and Photos
desktop/mobile references were refreshed for the Dental Front Desk /
Receptionist program in PR #79, using Linux capture run 41662304321 at commit
20466c8, which matches the PR's head commit 0be3d75 except for a temporary
capture workflow change that is not included here. Two changes were inspected:
the Request Course Info form now lists the Front Desk program with its Jan 9
start, and the footer course list now links the Front Desk program. Every other
part of each page only moves down to make room. Content references for the same
routes add only the new footer and menu link; the home images list was left as
it was. All other route images are unchanged.

Home desktop/mobile and Dental Assisting Program desktop references were
refreshed for the hiring and "complete program" copy in PR #84, using Linux
capture run 41901782998 at the PR's head commit 958fe4d. Inspected changes:
the hero lede, the program card's new eyebrow and intro, the new "Training
that leads to a job" section after the front-desk intro, and the DA page's
"Help getting hired" block. Everything else only moves down to make room.
Dental Assisting Program mobile still passes against its existing reference
and was not replaced. All other route images are unchanged.

November 6, 2026 SEO/AEO changes (PR #88): all ten page PNGs were captured and reviewed in Linux run 42267352174 at eda0ffc for the new footer navigation and program decision guide. Home and Dental Assisting Program desktop/mobile were then recaptured and reviewed in run 42269015840 at 41eec46 for neutral lecture-format wording. All other PNGs were byte-identical in the second capture. Browser jobs now explicitly use Ubuntu 24.04; reduced-motion, seasonal/promo/widget isolation and visual tolerances are unchanged. Existing calendar baseline files were preserved.

December 7, 2026 SEO & organic growth release: all ten page PNGs were captured and reviewed on Ubuntu 24.04 in Linux run 47993416704 at 0a4832c for the new course-page FAQ accordions and prerequisite/guide cross-link blocks (`dental-assisting-program`, `infection-control`), the homepage Dental Board hub links row (`home`), and the updated `Roseville Dental Academy` footer copyright across all routes. Existing calendar baseline files, masks, reduced-motion/seasonal/promo isolation, and visual tolerances are unchanged.

December 11, 2026 · Reviewed the ten Ubuntu desktop and phone images from [run 48903929605](https://github.com/enzo-prism/roseville-dental-academy/actions/runs/48903929605) at 04b306c. The shared header and announcement, classroom carousel, program facts, rails, calendar, course cards and inquiry forms changed. The later short-phone adjustment applies below both capture heights. See the calendar directory for the separate December dashboard pair. Existing masks and thresholds are unchanged.

December 28, 2026 · Reviewed all ten captures from the [December 24 design pass](https://github.com/enzo-prism/roseville-dental-academy/actions/runs/51673739546) against the [December 28 release checks](https://github.com/enzo-prism/roseville-dental-academy/actions/runs/52431943550). Replaced only Home and Photos at both widths and Member login on desktop. These show the updated photo grid, social images and video posters, account controls and footer. The five failing cases had the expected fonts, no missing images above the fold, no header overlap, no overflow and no failed resources. The calendar directory records the separate January publication. Capture settings and tolerances are unchanged.
