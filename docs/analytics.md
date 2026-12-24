# Analytics Event Contract

Roseville Dental Academy uses Vercel Web Analytics for page views and custom events, plus GA4, Google Ads, Hotjar, Meta Pixel, and the ChatGPT Ads Measurement Pixel for the current reporting and paid-media paths.

## Runtime Sources

- `app/layout.tsx` mounts `@vercel/analytics/next`, GA4, Hotjar, Meta Pixel, the ChatGPT Ads Measurement Pixel, and the shared interaction listener. GA4 and Meta Pixel stay in `<head>` for early paid-media attribution; Hotjar loads with `lazyOnload` (after load, when the browser is idle) to keep it off the phone's main thread during startup.
- `components/site/analytics-bootstrap.tsx` injects the GA4, Google Ads (`AW-1012019828`), and Meta Pixel snippets in the document head so a 2–3s in-app visit still records `page_view`. One `gtag.js` tag (loaded with the GA4 ID) then `config`s both the GA4 measurement ID and the Google Ads ID. Do not add a second `gtag.js` script.
- `app/lp/[slug]/page.tsx` serves noindex ad landing pages for paid social campaigns. The three live Meta landers (`/lp/dental-assisting-enroll`, `/lp/coronal-sealants-renewal`, `/lp/infection-control-office-compliance`) use stripped chrome and a first-viewport form.
- `components/site/interaction-analytics.tsx` is the custom event source of truth.
- `components/site/google-analytics.tsx` exports `trackGaEvent`, the helper for named GA4 events. It does not send page views.
- GA4 page views: the head bootstrap sends one explicit landing `page_view` (`send_page_view: false` on the config). Later in-site page views come from the GA4 stream's Enhanced Measurement setting **Page changes based on browser history events**, which must stay on. Never put `page_path` or `page_location` in `gtag('config', ...)`: gtag keeps those for the whole visit. Until December 22, 2026 that filed in-site page views under the visitor's landing page, so Pages reports before the release overstate landing pages (mostly `/`). A second `config` call for the same ID does not send a page view.
- `components/site/meta-pixel.tsx` owns Meta Pixel SPA page-view tracking and safe standard event helpers.
- `components/site/openai-ads-pixel.tsx` owns ChatGPT Ads Pixel initialization, consent enforcement, PII-free page views, and accepted-lead measurement. Phone and WhatsApp clicks do not fire `lead_created`.
- `lib/analytics-page-url.ts` keeps `page_location` and `page_path` as origin + pathname + `window.location.search` so `utm_*` and `fbclid` survive on named events. The bootstrap keeps the same query string on the landing `page_view`.

## Paid Social Landing Pages

Current paid social ad landing pages are noindex conversion routes, not SEO pages:

- `/lp/dental-assisting-student-story`
- `/lp/dental-assisting-enroll`
- `/lp/dental-assisting-tiktok`
- `/lp/infection-control-office-awareness`
- `/lp/infection-control-office-compliance`
- `/lp/coronal-polish-office-awareness`
- `/lp/coronal-sealants-renewal`
- `/lp/rda-renewal-ready`
- `/lp/pit-fissure-sealants-rda`

Use readable landing-page paths and UTMs for campaign detail:

`/lp/dental-assisting-student-story?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=dental_assisting_testimonial&utm_id={{campaign.id}}&utm_source_platform=meta_ads&utm_content=student_video_{{ad.id}}`

### Current Meta ad routing

The editable Roseville Dental Academy boosts audited on July 16, 2026 use this contract:

| Meta ad | State at audit | Website route | `utm_campaign` | `utm_content` prefix |
| --- | --- | --- | --- | --- |
| July 16 Coronal + Sealants renewal | Active | `/lp/coronal-sealants-renewal` | `coronal_sealants_renewal` | `renewal_ready_original_copy_` |
| July 9 Infection Control office compliance | Active | `/lp/infection-control-office-compliance` | `infection_control_office_compliance` | `office_compliance_ic189_` |
| June 14 Dental Assisting enrollment | Active | `/lp/dental-assisting-enroll` | `dental_assisting_enrollment` | `student_story_` |
| May 12 Sealants for existing RDAs | Paused | `/sealants` | `coronal_sealants_enrollment` | `existing_rda_` |

Live Saturday Academy ads already point at `/lp/dental-assisting-enroll`. Do not change those destinations. They currently send `utm_campaign=saturday_academy_sep12` and `utm_content` prefixes `static_photo_`, `tiktok_video_`, or `static_type_` plus `{{ad.id}}`. Keep those live tags; do not rewrite them to `student_story_`.

The site parses a trailing numeric Meta ad ID from known `utm_content` prefixes (`static_photo_`, `tiktok_video_`, `static_type_`, `office_compliance_ic189_`, `renewal_ready_original_copy_`, `student_story_`, `video_sept25_clinical_`, `photo_sept18_graduation_`, `ic189_student_`, `ic189_cert_`) into a hidden `ad_id` field, and copies `campaign_id` from `utm_id` when present. The entire suffix must be 5–40 digits; arbitrary numeric suffixes and unresolved macros are not inferred. Captured native IDs and click IDs remain source-observed evidence; an exact-ad attribution claim requires a validated platform join. A click ID alone does not resolve an ad, and unparsed `utm_content` alone remains tier C.

Legacy paid Meta links also put the ad-set ID in `utm_term`. The site recovers that value only when it is 5–40 digits, the creative uses a supported numeric prefix above, its parsed ad ID agrees with the effective native ad ID, and the effective platform is `meta`, `meta_ads`, `facebook`, `instagram`, `fb`, or `ig` with medium `paid_social`, `paid-social`, `paid`, `cpc`, or `ppc`. Platform precedence is explicit `platform`, then `utm_source_platform`, then `utm_source`; a conflicting non-Meta platform prevents this fallback. `fbclid` alone is insufficient. Explicit `ad_id`, `adset_id` / `ad_set_id`, and `campaign_id` take precedence. Recovery applies independently to fresh and previously stored first/conversion touches, preserving their identity, timestamps, and original tags. First-touch reporting and consent handling are unchanged.

For new Meta links, prefer explicit native parameters `ad_id={{ad.id}}&adset_id={{adset.id}}&campaign_id={{campaign.id}}` alongside the existing UTMs, and read back the resolved destination before launch. Supporting old tag formats does not verify that Meta delivered the ad or accepted a conversion event.

Append `{{ad.id}}` to each `utm_content` prefix. Every Meta destination also uses `utm_source={{site_source_name}}`, `utm_medium=paid`, `utm_id={{campaign.id}}`, and `utm_source_platform=meta_ads`. Keep `utm_source` dynamic so Facebook and Instagram remain distinguishable while `utm_source_platform` supplies one stable Meta rollup.

The active May 13 legacy boosted post is an exception: Meta controls its destination through the original post and does not expose the link in the boost editor. Do not report that legacy boost as UTM-complete. If it needs new attribution, recreate it as a new ad with the current contract instead of changing the original post in place.

TikTok Dental Assisting ads should point to:
`/lp/dental-assisting-tiktok?utm_source=tiktok&utm_medium=paid_social&utm_campaign=dental_assisting_tiktok&utm_content=video_01`

Landing page forms submit the existing Formspree payload plus `landing_page`, `campaign_intent`, `course_interest`, `page_path`, a query-stripped external `referrer`, and the standard UTM fields, including `utm_id` and `utm_source_platform`. They also send parsed `ad_id` and `campaign_id`. They capture Google/Microsoft IDs (`gclid`, `gbraid`, `wbraid`, `dclid`, `msclkid`), Meta IDs (`fbclid`, `fbc`, `fbp`), TikTok IDs (`ttclid`, `ttp`), and Snap IDs (`ScCid`/`sccid`, `sc_click_id`) for private reconciliation. Meta `_fbc` / `_fbp` cookies are read, and a missing `_fbc` is built from `fbclid`, only when attribution consent is granted. Denied, absent, unknown, or GPC/DNT consent leaves those browser IDs empty. `/lp/*` forms keep their hidden `landing_page` slug; the stamp does not overwrite it.

Both live Formspree inboxes use this same campaign stamp: `mpqgyjjg` on `/lp/dental-assisting-enroll`, and `xzdkgaeg` on course-info, contact, program, and other landing pages (including coronal `form_key=mwvdrnrk`). Do not move enroll posts onto `xzdkgaeg`. When the current URL is clean, hidden `utm_*` / click-ID / `ad_id` fields are filled from the **latest paid click**, using the same order as the dashboard `hasPaidAttributionTouch` predicate: a paid medium (`cpc`, `ppc`, `paid`, `paid_social`, `paid-social`) wins; unpaid mediums (`social`, `organic`, `gmb`, `gbp`, `google_business_profile`) are not paid even when Meta appends an `fbclid` to an IG post, bio link, or GBP share; otherwise a click id with no non-paid medium still counts as paid. A later GBP or organic Instagram/social visit does not drop a Meta `utm_*`, `ad_id`, or landing page. Course and contact forms fill empty `landing_page` from that paid stamp; `/lp/*` keeps the lander slug. First-touch identity stays in `first_touch_*` and is not overwritten. The submit also sends `conversion_landing_page` (the converting visit's landing page — the conversion-touch path) and `first_touch_page_path`. `page_path` is the page that submitted the form. `lead_source` and `how-heard` stay `website` on Formspree forms; they mark the contact channel (website vs phone vs WhatsApp), not the ad platform. Dashboard / sheet Meta tagging must use `utm_source`, `fbclid`, or `conversion_touch_*`, never `lead_source`.

Attribution is stored as first-touch, conversion-touch, and last-paid-click records. The first campaign touch is immutable across later visits; empty gaps can only be filled during that same browser visit. A later campaign or click-ID touch becomes the conversion touch. Only a **paid** visit updates the last-paid-click stamp (`hasPaidTouch`: paid medium, or a click id with no unpaid medium). An unpaid Instagram/social or GBP visit — including one that carries an `fbclid` — still becomes the conversion touch, but it does not replace the last paid click. That is why Google → Meta → organic IG + `fbclid` still stamps the Meta ad instead of falling back to the Google first touch. A later organic visit or referrer-only page view does not overwrite first-touch UTMs. Both include a capture time, landing path, first-party anonymous/session IDs, available GA client/session IDs, UTMs, exact click IDs, and native ad dimensions when those dimensions are present in the URL. The record lasts for 90 days in first-party local storage, with a same-session copy and a compact same-site cookie backup of the stamp fields. Instagram in-app browsers can drop a large full-record cookie; the compact stamp and session copy keep Meta tags across lander → course-page navigation. Late `_fbp` / `_fbc` cookies still fill an already stored Meta touch after the visitor leaves the tagged URL, and only when consent is granted. The compact stamp cookie stores `fbclid` once and does not also persist `fbc` / `fbp`. Global Privacy Control, Do Not Track, or an explicit denied RDA consent cookie restricts storage to the current browser session; unavailable storage falls back to memory without blocking the form.

Ad click IDs and first-party browser IDs stay out of GA4, Meta, and Vercel custom-event properties except for the accepted `Lead` payload. Click-to-call and WhatsApp `Contact` events do **not** inherit stored UTMs or parsed `ad_id`. Those channels drop query tags the moment the visitor leaves the site, so the site only sends a source mark (`how_heard` / `lead_source` = `phone` or `whatsapp`) so reporting can bucket them as Unattributed-phone / Unattributed-whatsapp instead of pretending they came from an ad. The remaining click IDs are sent only with the accepted Formspree lead and to the private same-origin attribution receipt endpoint.

`tel:` cannot carry a source mark into the phone system or Formspree without a new call-tracking backend (for example CallRail). Phone clicks are therefore marked only in on-site analytics. They stay unattributed in the lead ledger. Do not invent `ad_id` for those clicks.

WhatsApp compose text keeps the academy number `19165075157` and appends only:

```
how-heard: whatsapp
lead_source=whatsapp
```

Do not append campaign, creative, or `ad_id` tags to that prefill. Public Formspree forms send the same first-touch UTM / click-ID / `ad_id` stamp plus `lead_source=website` and `how-heard=website`. `SitePageRenderer` in `components/site/site-page.tsx` is not mounted on the live shell and is not a public lead path.

### "How did you hear about us?" (self-reported source)

Every public lead form (course-info request, contact, and all `/lp/*` landers) asks a required **"How did you hear about us?"** question (`lib/how-heard.ts`, rendered by `HowHeardField` in `components/academy/form-kit.tsx`). Options: Facebook or Instagram ad, Google search, AI (ChatGPT, etc.), A friend told me, Other. Picking **Other** reveals a required free-text field (max 120 characters) that is removed from the form again if the visitor switches answers.

- Formspree receives the answer as `How did you hear about us?` and, for Other, the detail as `How did you hear about us? (please specify)`. These human-readable names are deliberate (they read cleanly in lead emails) and are separate from the hidden attribution stamp `how-heard=website`, which still means "submitted through a website form".
- GA4 (`generate_lead`, `lead_form_submit`) and Vercel (`lead_form_submit`) receive only the categorical answer as `self_reported_source` (`facebook_instagram_ad`, `google_search`, `ai`, `friend`, `other`). The free-text detail never leaves Formspree, and Meta's `Lead` payload is unchanged. To report on it in GA4, register `self_reported_source` as an event-scoped custom dimension.
- The private attribution ledger and receipt are unchanged (they only accept attribution fields; see `lib/server/attribution-validation.ts`).

Every accepted AJAX form request receives one non-PII UUID before submission. It is sent only as `lead_event_id`, and the same value joins Formspree payload fields, GA4, Meta, Vercel, and the pending private-ledger receipt. It is not Formspree's immutable submission `_id`. Authenticated reconciliation uses the canonical `form_id:_id` lead identity and only then verifies the matching browser `lead_event_id`. Final lead/conversion events fire only after Formspree returns an HTTP-success response; rejected or failed requests show the inline error state and are not counted as leads. A short in-flight lock also prevents rapid double-clicks from creating duplicate requests.

The site starts a best-effort request for a short-lived, server-signed receipt token bound to that
form and browser event. The private ledger accepts only its durable nonce; an identical retry is safe,
while a changed replay is rejected. Token or ledger downtime never changes an accepted Formspree lead
into a form error.

After Formspree accepts a request, the browser sends a best-effort `AttributionReceipt` to `/api/attribution/receipt`. The receipt contains no student-entered name, email, phone, notes, or message. It stores first/conversion touch metadata against the same lead event ID for later canonical Formspree verification. A receipt outage never changes an already accepted lead into a visible form error; canonical Formspree reconciliation remains the lead-identity recovery path. It cannot restore campaign/click evidence omitted from a receipt or stripped for missing consent.

Vercel receives `ad_landing_view`, `cta_click`, and accepted `lead_form_submit` custom events with the same non-PII campaign context. This supports a landing view → CTA → accepted lead funnel without sending names, email addresses, phone numbers, notes, or full ad click IDs to Vercel.

The Infection Control office-compliance ad page uses `form_key=infection_control_office_compliance` and can use `NEXT_PUBLIC_FORMSPREE_INFECTION_CONTROL_AD_ENDPOINT` once a dedicated Formspree form ID is available. Until then, it falls back to the shared Formspree endpoint while keeping the campaign payload separated.

The TikTok Dental Assisting page uses `form_key=dental_assisting_tiktok` and can use `NEXT_PUBLIC_FORMSPREE_DENTAL_ASSISTING_TIKTOK_ENDPOINT` once a dedicated Formspree form ID is available. Until then, it falls back to the shared Formspree endpoint while keeping TikTok leads separated by campaign payload.

### Formspree inboxes and reporting

RDA currently uses three verified Formspree inboxes:

| Landing route | Formspree ID | HTTP API state |
| --- | --- | --- |
| `/lp/dental-assisting-enroll` | `mpqgyjjg` | Enabled; dedicated read-only reporting credential verified |
| `/lp/coronal-sealants-renewal` | `xzdkgaeg` with `form_key=mwvdrnrk` | Shared live Google Sheets inbox; dedicated ID retained for attribution |
| All other `/lp/*` routes | `xzdkgaeg` | Shared registration/contact inbox and fallback |

Operational reports must ingest `xzdkgaeg` and `mpqgyjjg`, merge them into one lead schema, and deduplicate only by the immutable Formspree `form_id:_id`. The browser-provided `lead_event_id` is a separate reconciliation field and never replaces the Formspree `_id`. Historical records from `mwvdrnrk` remain available through its read-only API, while new coronal/sealants leads arrive in `xzdkgaeg` tagged with `form_key=mwvdrnrk`.

The two dedicated HTTP APIs are enabled. Only scoped, read-only credentials are retained. They live outside this repository in the ignored local integration at `~/.openclaw-mac-telegram/workspace/integrations/formspree/`; no Formspree API credential belongs in this repository, a Vercel environment variable, client-side code, screenshots, or logs. A credential authorized for one form must not be reused for another form.

Use the safe local reader to verify access without printing keys:

```bash
python3 ~/.openclaw-mac-telegram/workspace/integrations/formspree/formspree_reader.py list
python3 ~/.openclaw-mac-telegram/workspace/integrations/formspree/formspree_reader.py fetch --hashid mpqgyjjg --all-pages --transport api
python3 ~/.openclaw-mac-telegram/workspace/integrations/formspree/formspree_reader.py fetch --hashid mwvdrnrk --all-pages --transport api
```

## Vercel Custom Events

The event layer avoids student-entered names, email addresses, phone numbers, notes, and message text. It only sends low-cardinality labels, public destinations, or predefined course-interest values.

| Event | When it fires | Key properties |
| --- | --- | --- |
| `cta_click` | Hero, contact, and quick sign-up CTAs | `cta`, `location`, `destination` |
| `nav_click` | Header and footer navigation links | `label`, `location`, `destination` |
| `contact_action` | Phone, email, WhatsApp, directions, or contact-form-open actions | `action`, `location`, `destination`; phone/WhatsApp also send `how_heard` and `lead_source` |
| `social_click` | Facebook, Instagram, or TikTok links | `platform`, `location`, `destination` |
| `portal_click` | Resume portal entry points | `portal`, `location`, `destination` |
| `file_download` | Public PDF downloads | `file_name`, `file_type`, `location` |
| `outbound_click` | Other external links | `domain`, `location`, `destination` |
| `lead_form_submit` | Formspree accepts a valid sign-up, contact, or registration request | `form_id`, `source`, `lead_event_id`, `selected_count`, `selected_items`, `landing_page`, `campaign_intent`, `course_interest`, UTM fields |
| `lead_form_invalid` | Sign-up or registration submit blocked by missing required selections | `form_id`, `reason`, `selected_count` |

## Google Analytics Events

GA4 receives a mix of recommended events and named custom events. Recommended events use Google's prescribed parameters where they fit, then custom parameters add report context.

`generate_lead` is configured as the GA4 key event. Do not also mark `lead_form_submit` as a key event, because the two events describe the same accepted request and would double-count conversions.

| Event | Type | When it fires | Key parameters |
| --- | --- | --- | --- |
| `ad_landing_view` | Custom | `/lp/*` landing page view | `landing_page`, `campaign_intent`, `course_interest`, `content_category`, `page_path`, UTM fields |
| `generate_lead` | GA4 recommended | Formspree accepts a valid sign-up, contact, or registration request | `form_id`, `form_name`, `lead_source`, `lead_type`, `source_page`, `lead_event_id`, `selected_count`, `selected_items`, `landing_page`, `campaign_intent`, `course_interest`, `self_reported_source`, UTM fields |
| `select_content` | GA4 recommended | CTA, nav, portal, social, and file selections | `content_type`, `content_id`, `link_location`, `link_url` |
| `file_download` | GA4 enhanced/recommended-style | Public PDF downloads | `file_name`, `file_extension`, `link_location`, `link_url` |
| `cta_click` | Custom | Primary CTAs | `cta_id`, `cta_location`, `link_url` |
| `nav_click` | Custom | Header and footer navigation | `nav_label`, `link_location`, `link_url` |
| `contact_action` | Custom | Phone, email, WhatsApp, directions, or contact-form-open actions | `contact_method`, `link_location`, `link_url`; phone/WhatsApp also send `how_heard` and `lead_source` |
| `click_to_call` / `email_click` / `whatsapp_click` | Custom | Phone, email, and WhatsApp click-to-chat clicks | `contact_method`, `link_location`, `link_text`, `link_url`; phone/WhatsApp also send `how_heard` and `lead_source` |
| `conversion` | Google Ads | Formspree accepts a valid lead request (same success-only, de-duplicated path as `generate_lead`) | `send_to` (`AW-1012019828/ihz-CPW9xJQdEPTkyOID`), `transaction_id` (the same `lead_event_id` passed to Meta as `eventID`) |
| `social_click` | Custom | Facebook, Instagram, or TikTok links | `method`, `social_platform`, `link_location`, `link_url` |
| `portal_click` | Custom | Resume portal entry points | `portal`, `link_location`, `link_url` |
| `outbound_click` | Custom | External links not otherwise categorized | `link_domain`, `link_location`, `link_url`, `outbound` |
| `lead_form_submit` | Custom | Accepted lead paired with `generate_lead` | `form_id`, `lead_source`, `lead_type`, `source_page`, `lead_event_id`, `selected_count`, `selected_items`, `landing_page`, `campaign_intent`, `course_interest`, `self_reported_source`, UTM fields |
| `lead_form_invalid` | Custom | Submit blocked by required selections | `form_id`, `reason`, `selected_count` |

For GA4 reporting beyond event counts, register useful event-scoped custom dimensions for `form_id`, `lead_source`, `lead_type`, `source_page`, `selected_items`, `landing_page`, `campaign_intent`, `course_interest`, `renewal_focus`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_id`, `utm_source_platform`, `utm_content`, `cta_id`, `cta_location`, `contact_method`, `link_location`, `nav_label`, `portal`, and `social_platform`.

## Enrollment funnel

The private `/enroll` layout loads GA4 under the same GPC, DNT, and denied-cookie gate as Meta on public pages. Meta, Hotjar, and the public analytics scripts stay off enrollment routes. GA4 receives only the origin, pathname, and a validated `course` query parameter as the page location. The private funnel omits names, emails, phones, enrollment references, and Stripe identifiers.

| GA4 event | When it fires | Parameters |
| --- | --- | --- |
| `enroll_view` | Enrollment landing page loads | `course_id` when a course is selected |
| `enroll_date_select` | Student chooses a date | `course_id`, `course_date`, `value`, `currency`, `seats_left_bucket` |
| `enroll_start` | Student activates the payment button | Date selection fields when a date is selected, otherwise `course_id` |
| `seat_check` | Checkout responds with 200, 409 or 503 | Same as date selection plus `result` (`open`, `full`, `unavailable`) |
| `begin_checkout` | Immediately before Stripe redirect | Same as date selection plus GA4 `items` |
| `checkout_cancelled` | Student returns through the cancellation URL | `course_id` when known |
| `purchase` | The owner opens a verified paid confirmation (reloads are suppressed in the same tab; GA4 can deduplicate by a stable, one-way transaction ID across tabs) | `course_id`, `course_date`, `value`, `currency`, and GA4 `items` |
| `select_content` | Public course checkout CTA clicked | `content_type=enroll_cta_click`, `item_id` (course ID), `value`, `currency` |

## Meta Pixel

The Meta Pixel base code uses the shared `lib/meta-pixel-config.ts` default pixel ID `356932321507746` (public override retained). GPC, DNT, or any explicit denied RDA consent cookie blocks/revokes JavaScript Meta measurement. Unknown consent preserves the existing browser behavior without writing a consent grant. It sends the initial `PageView` during page load, then `components/site/meta-pixel.tsx` sends additional `PageView` events on client-side route changes. The bootstrap sets `fbq.disablePushState` before `fbevents.js` loads, because Meta otherwise also counts history changes itself and each in-site page view is recorded twice (as it was until December 22, 2026).

An optional second browser pixel is read from `NEXT_PUBLIC_META_SECONDARY_PIXEL_ID`. It is unset by default, so the bootstrap stays the historical `fbq('init', primary)` plus `fbq('track', 'PageView')` snippet. The intended Infection Control ads dataset is `2267802987317047`; it is not a code default. A blank value or a value equal to the primary ID is treated as unset. When set and distinct, both pixels are initialized under the same consent/GPC/DNT gate, `PageView` and accepted `Lead` are sent once to each pixel with `fbq('trackSingle', id, ...)`, and Lead uses the same `eventID` on both calls. The noscript image for the secondary ID is emitted only then.

Server-side Meta CAPI stays tied to the primary browser identity. The existing dataset-mismatch guard still refuses when `META_CAPI_PIXEL_ID` differs from `getMetaPixelId()`. A configured secondary pixel does not retarget CAPI or dual-send server events. Enable in Vercel by adding the variable named `NEXT_PUBLIC_META_SECONDARY_PIXEL_ID` and redeploying; roll back by unsetting it and redeploying. Two pixels let ads that optimize on the secondary dataset see browser events, at the cost of a browser-only second stream and two Event Manager views. See `docs/meta-ads-readiness.md`.

Safe Meta standard events:

| Event | When it fires | Safe parameters |
| --- | --- | --- |
| `InitiateCheckout` | Public course checkout CTA clicked | `content_name` (course ID), `content_category=course_enrollment`, `value`, `currency` |
| `ViewContent` | `/lp/*` landing page view | `content_name`, `content_category`, `landing_page`, `campaign_intent`, `course_interest`, `page_path`, UTM fields |
| `Lead` | Formspree accepts a valid lead request | `content_name`, `content_category`, `source_page`, `lead_event_id`, `selected_count`, `selected_items`, `landing_page`, `campaign_intent`, `course_interest`, `page_path`, UTM fields |
| `Contact` | Phone, email, or WhatsApp click-to-chat click | `content_name` (`call`, `email`, or `whatsapp`), `content_category`, `link_location`, `page_path` (query-free); phone/WhatsApp also send `how_heard` and `lead_source` (`phone` or `whatsapp`) and never send stored `utm_content` or `ad_id` |

WhatsApp `wa.me` links keep the academy number `19165075157`. The prefilled compose text always includes a source mark (`how-heard: whatsapp` and `lead_source=whatsapp`) and never campaign or `ad_id` tags. If that URL would change the number or fail to parse, the original untagged number-only link is left in place.

Do not send student-entered names, email addresses, phone numbers, notes, or message text to Meta events.

The browser `Lead` event passes the accepted `lead_event_id` as Meta's separate `eventID` option. A future server-side Conversions API `Lead` must use the same event name and event ID so Meta can deduplicate the browser and server copies.

## Retired Snapchat Pixel

Snapchat Pixel is no longer mounted. The June 17, 2026 RDA meeting discontinued Snapchat ads because location control was poor, so active paid-media tracking now prioritizes Meta and Google.

## ChatGPT Ads Measurement Pixel

OpenAI measurement requires `NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID` (production RDA ID:
`Ek4Sce2YRxrGHS3oL51Qac`). Unset or invalid configuration disables it. Production
measurement runs only on `rosevilledentalacademy.com` and `www.rosevilledentalacademy.com`;
localhost accepts only the designated `playwright-test-pixel` fixture.

Unknown consent blocks SDK loading and identifier storage. Explicit global RDA consent
cookies remain compatible; GPC, DNT, global denial and a specific OpenAI decline override
a grant. The inline footer choice allows opt-in and later withdrawal without a floating
cookie banner. A stale stored grant is not trusted when consent storage is read-only.

The SDK runs only in `/measurement/openai.html`, a hidden iframe with
`sandbox="allow-scripts"` and an opaque origin. It cannot read the parent form DOM, even
when OpenAI remote configuration enables automatic advanced matching. The parent never
runs `window.oaiq`. Page paths, titles, names, contact details, and form answers are not
provided to this transport. This integration measures accepted course inquiries only;
it no longer sends OpenAI page-view events.

After consent, the native URL `oppref` is preserved exactly in a separate 30-day browser
record. Capture consumes only that URL parameter, retaining UTMs and fragments. Refresh
does not renew the expiry. Expiry, denial, GPC and DNT delete the stored reference.
Denied browser signals also remove a native reference from the URL. Each submission
captures its permitted reference and consent epoch before the Formspree request. Only
an accepted response can become a lead. A reference valid at submission remains tied
to that request through response or SDK delay; a new submission after expiry has none.
Withdrawal invalidates in-flight and queued work, even if followed by re-grant. Isolated
reference buckets stay alive for the document lifetime so SDK batching does not lose
already queued work or assign a newer click to an older request.

Only the existing accepted Formspree `rda:lead-form-success` UUID crosses the authenticated
message channel. The frame calls `lead_created` with `{ type: "customer_action" }`, the
original `event_id` and `opt_out: true`. `opt_out` limits future personalization; it does
not disable automatic advanced matching. Opaque isolation is the protection. Failed and
rejected forms do not dispatch the existing success event. Form behavior and the shared
other-platform attribution runtime are unchanged.

Run `pnpm test:openai` for consent, expiry, navigation, storage failure and real-SDK
isolation tests with automatic matching enabled. All collector/configuration browser
requests and third-party form providers are intercepted. The test downloads only the
public SDK source. Queue acknowledgement is not live ingestion or ad attribution proof.

## Validation

Run `pnpm lint`, `pnpm build`, and `pnpm test:interactions` after changing event logic. `pnpm test:smoke` verifies the analytics and pixel script mounts. `pnpm test:attribution` covers the unset/primary-only Meta path and CAPI's primary-only guard. `pnpm test:meta-secondary` starts a dedicated server with `NEXT_PUBLIC_META_SECONDARY_PIXEL_ID` and checks that both pixels receive one PageView and one accepted Lead.

For production verification, do not create a fake lead. Open a landing page with test UTMs and synthetic click IDs, confirm the hidden form fields plus first/conversion-touch persistence, and verify that GA4, Meta Pixel, and Vercel Analytics collectors are ready. Use the next real accepted lead to confirm Formspree arrival, the private receipt, GA4 Realtime plus the `generate_lead` key event, Meta browser/server event-ID deduplication when CAPI is enabled, and the matching Vercel `ad_landing_view` → `cta_click` → `lead_form_submit` funnel.

For the exact September 29 Sealants creatives, native ID parameters, consent limits and database-first release checks, see `docs/meta-ads-readiness.md`.
