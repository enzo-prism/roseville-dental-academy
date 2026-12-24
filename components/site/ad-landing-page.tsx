"use client";

import type { FormEvent } from "react";
import { useEffect, useId, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  LoaderCircle,
  Mail,
  MessageSquareText,
  Phone,
  Quote,
  Send,
  Star,
  UserRound,
} from "lucide-react";
import Image from "next/image";

import { FloatField, HowHeardField, validateFormControls } from "@/components/academy/form-kit";
import { LeadFormError, LeadFormSuccess } from "@/components/site/lead-form-status";
import { OpenAIMeasurementFormOptIn } from "@/components/site/openai-measurement-choice";
import { trackGaEvent } from "@/components/site/google-analytics";
import { trackSiteEvent } from "@/components/site/interaction-analytics";
import { trackMetaPixelEvent } from "@/components/site/meta-pixel";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { LeadAttributionHiddenFields } from "@/components/site/lead-attribution-fields";
import {
  UTM_FIELDS,
  useLeadAttribution,
  useLeadFormSubmit,
} from "@/components/site/use-lead-form";
import { Button } from "@/components/ui/button";
import {
  isPaidTrafficLanderSlug,
  type AdLandingPage as AdLandingPageData,
} from "@/lib/ad-landing-pages";
import { siteContact, whatsAppUrl } from "@/lib/site-data";

export type OfficeOffer =
  | { status: "full" | "unavailable" }
  | { status: "open"; date: string; price: string; seats: number; href: string };

type AdLandingPageProps = {
  officeOffer?: OfficeOffer;
  page: AdLandingPageData;
};

const SELECT_ICONS = {
  calendar: CalendarDays,
  check: CheckCircle2,
  user: UserRound,
} as const;

function getLandingViewContext(page: AdLandingPageData) {
  const searchParams = new URLSearchParams(window.location.search);
  const utmContext = Object.fromEntries(
    UTM_FIELDS.map((field) => [field, searchParams.get(field) || undefined]),
  );

  return {
    campaign_intent: page.campaignIntent,
    content_category: page.contentCategory,
    course_interest: page.courseInterests.join(", "),
    landing_page: page.slug,
    page_path: page.path,
    ...utmContext,
  };
}

function trackLandingView(page: AdLandingPageData) {
  let attempts = 0;
  let retryTimer: number | undefined;
  let disposed = false;
  let didTrackGa = false;
  let didTrackMeta = false;
  let didTrackVercel = false;
  const viewContext = getLandingViewContext(page);

  const send = () => {
    attempts += 1;

    // The Analytics component initializes after child effects. Wait for the
    // first retry so the event is not lost during that handoff.
    if (!didTrackVercel && attempts > 1) {
      trackSiteEvent("ad_landing_view", viewContext);
      didTrackVercel = true;
    }

    if (!didTrackGa) {
      didTrackGa = trackGaEvent("ad_landing_view", viewContext);
    }

    if (!didTrackMeta) {
      didTrackMeta = trackMetaPixelEvent("ViewContent", {
        content_name: page.campaignIntent,
        ...viewContext,
      });
    }

    if ((!didTrackGa || !didTrackMeta || !didTrackVercel) && !disposed && attempts < 10) {
      retryTimer = window.setTimeout(send, 500);
    }
  };

  send();

  return () => {
    disposed = true;
    if (retryTimer) {
      window.clearTimeout(retryTimer);
    }
  };
}

function IconLabel({
  children,
  icon,
}: {
  children: string;
  icon: "calendar" | "check";
}) {
  const Icon = icon === "calendar" ? CalendarDays : CheckCircle2;

  return (
    <span className="rda-ad-icon-label" data-rda-lander-badge={icon === "calendar" ? "" : undefined}>
      <Icon aria-hidden="true" />
      {children}
    </span>
  );
}

/** Keeps "hands-on" on one line; balanced headings otherwise break at its hyphen. */
function HeroTitle({ title }: { title: string }) {
  return title.split(/(hands-on)/i).map((part, index) =>
    /^hands-on$/i.test(part) ? (
      <span className="whitespace-nowrap" key={index}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function StarRating({ rating }: { rating: number }) {
  const roundedRating = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <div className="rda-ad-rating" role="img" aria-label={`${roundedRating} out of 5 stars`}>
      {Array.from({ length: roundedRating }).map((_, index) => (
        <Star aria-hidden="true" fill="currentColor" key={index} />
      ))}
    </div>
  );
}

function AdLandingLeadForm({
  attribution,
  environment,
  formId,
  interestsLabel,
  onSubmit,
  page,
  status,
}: {
  attribution: ReturnType<typeof useLeadAttribution>;
  environment: string;
  formId: string;
  interestsLabel: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  page: AdLandingPageData;
  status: ReturnType<typeof useLeadFormSubmit>["status"];
}) {
  const [attempted, setAttempted] = useState(false);
  const [howHeardComplete, setHowHeardComplete] = useState(false);

  return (
    <aside className="rda-ad-form-panel" aria-labelledby={`${formId}-form-title`}>
      <div className="rda-ad-form-heading">
        <span className="rda-ad-form-icon">
          <ClipboardCheck aria-hidden="true" />
        </span>
        <div>
          <p className="rda-ad-eyebrow">Request info</p>
          <h2 id={`${formId}-form-title`}>{page.primaryCtaLabel}</h2>
          <p>{interestsLabel}</p>
        </div>
      </div>

      {status === "success" ? (
        <LeadFormSuccess
          copy="Your request is on its way. Admissions will follow up with availability, requirements, and registration next steps."
          title="Request sent"
        />
      ) : (
        <form
          action={page.formspreeEndpoint ?? siteContact.formspreeEndpoint}
          className="rda-ad-form ac-form"
          data-rda-form-id="ad_landing_lead"
          data-rda-landing-form="true"
          data-rda-signup-form="true"
          id="ad-lead-form"
          method="post"
          noValidate
          onSubmit={(event) => {
            setAttempted(true);
            if (!validateFormControls(event.currentTarget)) {
              event.preventDefault();
              return;
            }
            onSubmit(event);
          }}
        >
          <input name="_subject" type="hidden" value={`RDA landing page lead: ${page.slug}`} />
          <input name="Source page" type="hidden" value={page.metaTitle} />
          <input name="site" type="hidden" value={siteContact.formspreeOps.site} />
          <input
            name="form_key"
            type="hidden"
            value={page.formKey ?? siteContact.formspreeOps.formKey}
          />
          <input name="environment" type="hidden" value={environment} />
          <input name={siteContact.formspreeOps.qaField} type="hidden" value="false" />
          <input name="page_path" type="hidden" value={page.path} />
          <input name="referrer" type="hidden" value={attribution.referrer} />
          <input name="landing_page" type="hidden" value={page.slug} />
          <input name="campaign_intent" type="hidden" value={page.campaignIntent} />
          <input name="course_interest" type="hidden" value={interestsLabel} />
          <LeadAttributionHiddenFields attribution={attribution} />
          {page.courseInterests.map((interest) => (
            <input key={interest} name="Interested classes[]" type="hidden" value={interest} />
          ))}

          <div className="ac-field-grid">
            <FloatField
              autoComplete="name"
              className="ac-span-2"
              icon={UserRound}
              label="Full name"
              name="Name"
              required
              type="text"
            />
            <FloatField
              autoComplete="email"
              icon={Mail}
              inputMode="email"
              label="Email"
              name="_replyto"
              required
              type="email"
            />
            <FloatField
              autoComplete="tel"
              icon={Phone}
              inputMode="tel"
              label="Phone"
              name="Phone"
              pattern={"\\D*(\\d\\D*){10,15}"}
              required
              type="tel"
            />
          </div>
          {page.leadSelects?.map((field) => {
            const Icon = field.icon ? SELECT_ICONS[field.icon] : null;

            return (
              <label className="ac-select-field" key={field.name}>
                <span className="ac-select-label">
                  {Icon ? <Icon aria-hidden="true" /> : null}
                  {field.label}
                </span>
                <span className="ac-select-wrap">
                  <select
                    className="ac-select"
                    defaultValue={field.required ? "" : field.options[0]}
                    name={field.name}
                    required={field.required}
                  >
                    {field.required ? (
                      <option disabled value="">
                        Select one
                      </option>
                    ) : null}
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown aria-hidden="true" />
                </span>
              </label>
            );
          })}
          <HowHeardField
            invalid={attempted && !howHeardComplete}
            onAnswer={(_, complete) => setHowHeardComplete(complete)}
          />
          <FloatField
            icon={MessageSquareText}
            label="Questions or timing notes"
            multiline
            name="Notes"
            optional
            rows={3}
          />
          {page.consent ? (
            <label className="ac-check rda-ad-form-consent">
              <input name={page.consent.name} required type="checkbox" value="Yes" />
              <span aria-hidden="true" className="ac-check-box" />
              <span>{page.consent.label}</span>
            </label>
          ) : null}
          <OpenAIMeasurementFormOptIn />
          {status === "error" ? <LeadFormError /> : null}
          <button
            className="ac-btn ac-btn-primary ac-btn-lg ac-submit ac-submit-block"
            disabled={status === "submitting"}
            type="submit"
          >
            {status === "submitting" ? "Sending..." : page.primaryCtaLabel}
            {status === "submitting" ? <LoaderCircle aria-hidden="true" className="ac-spin" /> : <Send aria-hidden="true" />}
          </button>
          <p className="rda-ad-form-note">
            This request does not reserve a seat or collect payment. Admissions will
            confirm the right next step directly.
          </p>
        </form>
      )}
    </aside>
  );
}

export function AdLandingPage({ page, officeOffer }: AdLandingPageProps) {
  const formId = useId();
  const attribution = useLeadAttribution();
  const { status, submitLeadForm } = useLeadFormSubmit();
  const environment = process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV ?? "production";
  const interestsLabel = page.courseInterests.join(", ");
  const isPaidLander = isPaidTrafficLanderSlug(page.slug);
  const showGallery = Boolean(page.gallery?.length) && !isPaidLander;
  const hasCourseProof = Boolean(showGallery || page.reviews?.length);
  const socialProof = page.socialProof;

  useEffect(() => trackLandingView(page), [page]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!event.nativeEvent.isTrusted) {
      return;
    }

    event.preventDefault();
    void submitLeadForm(event.currentTarget);
  }

  const leadForm = (
    <AdLandingLeadForm
      attribution={attribution}
      environment={environment}
      formId={formId}
      interestsLabel={interestsLabel}
      onSubmit={handleSubmit}
      page={page}
      status={status}
    />
  );

  return (
    <article
      className={isPaidLander ? "rda-ad-landing rda-ad-landing-paid" : "rda-ad-landing"}
      data-rda-ad-landing-page={page.slug}
      data-rda-ad-lander={isPaidLander ? "true" : undefined}
    >
      <section
        className={isPaidLander ? "rda-ad-hero rda-ad-hero-paid" : "rda-ad-hero"}
        aria-labelledby={`${formId}-hero-title`}
      >
        {isPaidLander ? (
          <div className="rda-ad-hero-heading">
            <p className="rda-ad-eyebrow">{page.eyebrow}</p>
            <h1 id={`${formId}-hero-title`}><HeroTitle title={page.hero.title} /></h1>
            {officeOffer && (
              <div className="mt-3 grid justify-items-start gap-3">
                {officeOffer.status === "open" ? (
                  <>
                    <p>{officeOffer.date} · {officeOffer.price} per assistant · {officeOffer.seats} {officeOffer.seats === 1 ? "seat" : "seats"} left</p>
                    <Button asChild><a href={officeOffer.href}>Enroll one assistant — {officeOffer.price}</a></Button>
                  </>
                ) : (
                  <p>{officeOffer.status === "full" ? "The listed classes are full. Ask admissions about the next opening." : "Ask admissions for the next available class."}</p>
                )}
                <a className="font-semibold text-primary underline" href="#ad-lead-form">Ask about prerequisites or registering a team</a>
              </div>
            )}
          </div>
        ) : null}
        <div className="rda-ad-hero-copy">
          {isPaidLander ? null : (
            <>
              <p className="rda-ad-eyebrow">{page.eyebrow}</p>
              <h1 id={`${formId}-hero-title`}><HeroTitle title={page.hero.title} /></h1>
            </>
          )}
          <p className="rda-ad-hero-intro">{page.hero.intro}</p>
          <div className="rda-ad-hero-actions">
            <Button asChild>
              <a
                data-rda-ad-landing-cta="true"
                data-rda-campaign-intent={page.campaignIntent}
                data-rda-landing-page={page.slug}
                href="#ad-lead-form"
              >
                {page.primaryCtaLabel}
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                data-rda-lead-source="phone"
                href={`tel:${siteContact.phone.replace(/\D/g, "")}`}
              >
                Call {siteContact.phone}
              </a>
            </Button>
            {isPaidLander ? null : (
              <Button asChild data-rda-lead-source="whatsapp" data-rda-whatsapp="true" variant="whatsapp">
                <a
                  aria-label={siteContact.whatsAppLabel}
                  href={whatsAppUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <WhatsAppIcon />
                  <span>{siteContact.whatsAppLabel}</span>
                </a>
              </Button>
            )}
          </div>
          <div className="rda-ad-hero-signals" aria-label="Landing page highlights">
            {!officeOffer && <IconLabel icon="calendar">{page.hero.badge}</IconLabel>}
            <IconLabel icon="check">Roseville, CA hands-on training</IconLabel>
          </div>
        </div>
        {isPaidLander ? (
          <>
            {leadForm}
            <figure className="rda-ad-hero-media rda-ad-hero-media-paid">
              <Image
                alt={page.hero.imageAlt}
                height={720}
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                src={page.hero.imageSrc}
                width={1080}
              />
            </figure>
          </>
        ) : (
          <figure className="rda-ad-hero-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- Existing live assets are literal paths. */}
            <img alt={page.hero.imageAlt} src={page.hero.imageSrc} />
          </figure>
        )}
      </section>

      <section className="rda-ad-section rda-ad-facts" aria-label="Course facts">
        {page.facts.map((fact) => (
          <div className="rda-ad-fact" key={`${fact.label}-${fact.value}`}>
            <span>{fact.label}</span>
            <strong className={fact.value.length > 28 ? "rda-ad-fact-value-long" : undefined}>
              {fact.value}
            </strong>
          </div>
        ))}
      </section>

      {hasCourseProof ? (
        <section
          className="rda-ad-section rda-ad-course-proof"
          aria-labelledby={`${formId}-course-proof-title`}
        >
          <div className="rda-ad-section-heading rda-ad-section-heading-wide">
            <p className="rda-ad-eyebrow">{socialProof?.eyebrow ?? "Student proof"}</p>
            <h2 id={`${formId}-course-proof-title`}>
              {showGallery ? (socialProof?.title ?? "Student reviews and photos") : "What students say"}
            </h2>
          </div>
          <div className={showGallery && page.reviews?.length ? "rda-ad-course-proof-layout" : undefined}>
            {showGallery && page.gallery ? (
              <div
                className="rda-ad-gallery"
                aria-label={socialProof?.galleryLabel ?? "Student success photos"}
              >
                {page.gallery.map((image, index) => (
                  <figure
                    className={
                      index === 0
                        ? "rda-ad-gallery-card rda-ad-gallery-card-featured"
                        : "rda-ad-gallery-card"
                    }
                    key={`${image.src}-${image.caption}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- Existing live assets are literal paths. */}
                    <img
                      alt={image.alt}
                      data-rda-course-gallery-image="true"
                      src={image.src}
                    />
                    <figcaption>{image.caption}</figcaption>
                  </figure>
                ))}
              </div>
            ) : null}
            {page.reviews?.length ? (
              <div
                className="rda-ad-review-grid"
                aria-label={socialProof?.reviewLabel ?? "Student reviews"}
              >
                {page.reviews.map((review) => (
                  <article
                    className="rda-ad-review-card"
                    data-rda-course-review="true"
                    key={`${review.name}-${review.feature}`}
                  >
                    <div className="rda-ad-review-card-top">
                      <StarRating rating={review.rating} />
                      <span className="rda-ad-review-feature">{review.feature}</span>
                    </div>
                    <Quote aria-hidden="true" className="rda-ad-review-mark" />
                    <blockquote>{review.quote}</blockquote>
                    <footer className="rda-ad-review-footer">
                      <strong>{review.name}</strong>
                      <span>{review.meta}</span>
                    </footer>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="rda-ad-section rda-ad-proof" aria-labelledby={`${formId}-proof-title`}>
        <div className="rda-ad-section-heading">
          <p className="rda-ad-eyebrow">What to expect</p>
          <h2 id={`${formId}-proof-title`}>Know before you enroll</h2>
        </div>
        <div className="rda-ad-proof-grid">
          {page.proofPoints.map((point) => (
            <div className="rda-ad-proof-card" key={point}>
              <BadgeCheck aria-hidden="true" />
              <p>{point}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        className={
          isPaidLander
            ? "rda-ad-section rda-ad-details rda-ad-details-paid"
            : "rda-ad-section rda-ad-details"
        }
        aria-label="Program details"
      >
        <div className="rda-ad-detail-column">
          {page.sections.map((section) => (
            <section className="rda-ad-detail-block" key={section.title}>
              <h2>{section.title}</h2>
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <section className="rda-ad-detail-block">
            <h2>{officeOffer ? "Published course dates" : "Upcoming dates"}</h2>
            {page.dateGroups?.length ? (
              <div className="rda-ad-date-groups">
                {page.dateGroups.map((group) => (
                  <div className="rda-ad-date-group" key={group.courseId}>
                    <p className="rda-ad-date-group-label">{group.label}</p>
                    <div className="rda-ad-date-list">
                      {group.entries.map((entry) => (
                        <span
                          data-status={entry.status === "full" ? "full" : undefined}
                          key={`${group.courseId}-${entry.isoDate}`}
                        >
                          <time dateTime={entry.isoDate}>{entry.label}</time>
                          {entry.status === "full" ? (
                            <span
                              aria-label={`${group.label} ${entry.label} is full`}
                              className="rda-course-date-flag"
                            >
                              Full
                            </span>
                          ) : null}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rda-ad-date-list">
                {page.dates.map((date) => (
                  <span key={date}>{date}</span>
                ))}
              </div>
            )}
            <p className="rda-ad-muted">
              {officeOffer ? "For group availability or future dates, contact admissions." : "Dates are penciled in and admissions will confirm current availability."}
            </p>
          </section>
        </div>
        {isPaidLander ? null : leadForm}
      </section>
    </article>
  );
}
