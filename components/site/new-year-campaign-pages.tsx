import "@/app/front-office.css";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, CalendarDays, Phone, Sparkles, Users } from "lucide-react";

import { PageHero } from "@/components/academy/page-hero";
import { LiveSignupSection } from "@/components/site/live-signup-section";
import { StudentEnrollCta } from "@/components/site/student-enroll-cta";
import { PHONE_HREF } from "@/lib/da-program-facts";
import { frontOfficeInterests, frontOfficeProgram } from "@/lib/front-office-program";
import {
  NEW_YEAR_FRONT_OFFICE_PATH,
  NEW_YEAR_GUIDE_SLUG,
  NEW_YEAR_HUB_PATH,
  getNewYearStart,
  newYearDentalAssisting,
  getNewYearFrontOfficeFaqs,
  getNewYearHubFaqs,
} from "@/lib/new-year-campaign";
import { resourceArticlePath } from "@/lib/resource-articles";
import { signupInterestOptions, siteContact } from "@/lib/site-data";
import { studentPublicEnrollCtas } from "@/lib/student-enrollment";

// The shared Front Office tile label hardcodes "Starts Jan 9". On the campaign
// pages the tile follows the live Front Office start instead, so the form never
// contradicts the start badges.
function campaignInterestOptions(includeAll: boolean) {
  const start = getNewYearStart("dental-front-desk-program");
  const availabilityLabel = start.hasDate ? `Starts ${start.label}` : start.label;
  const options = includeAll ? signupInterestOptions : frontOfficeInterests;
  return options.map((option) =>
    option.value === "Front Office Program" ? { ...option, availabilityLabel } : option,
  );
}

const GUIDE_PATH = resourceArticlePath(NEW_YEAR_GUIDE_SLUG);
const facts = frontOfficeProgram.facts;

function PhoneButton({ secondary = true }: { secondary?: boolean }) {
  return (
    <a
      className={`ac-btn ${secondary ? "ac-btn-secondary" : "ac-btn-primary"}`}
      data-rda-lead-source="phone"
      href={PHONE_HREF}
    >
      <Phone aria-hidden="true" />
      {siteContact.phone}
    </a>
  );
}

function StartBadge({ label, hasDate }: { label: string; hasDate: boolean }) {
  return (
    <p className="ac-eyebrow inline-flex items-center gap-2" data-rda-new-year-start="true">
      <CalendarDays aria-hidden="true" className="size-4" />
      {hasDate ? `Starts ${label}` : label}
    </p>
  );
}

function FaqList({ faqs, label }: { faqs: readonly { question: string; answer: string }[]; label: string }) {
  return (
    <div aria-label={label}>
      {faqs.map((faq) => (
        <details className="ac-front-question" key={faq.question}>
          <summary>{faq.question}</summary>
          <p className="ac-body">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function NewYearHubPage() {
  const frontOfficeStart = getNewYearStart("dental-front-desk-program");
  const daStart = getNewYearStart("dental-assisting-program");

  return (
    <main className="ac-page" data-rda-new-year-page="hub" id="rda-main-content">
      <PageHero
        actions={
          <>
            <Link className="ac-btn ac-btn-primary" href={NEW_YEAR_FRONT_OFFICE_PATH}>
              Front desk: start in January <ArrowRight aria-hidden="true" />
            </Link>
            <a className="ac-btn ac-btn-secondary" href="#choose-your-path">
              Compare both paths
            </a>
          </>
        }
        aside={
          <figure className="ac-front-photo">
            <Image
              alt="Roseville Dental Academy students in scrubs posing together as a class."
              height={1000}
              priority
              sizes="(max-width: 900px) 100vw, 45vw"
              src="/assets/live/drive/class-group-scrubs.jpg"
              width={1400}
            />
            <figcaption>Your 2027 class could be next.</figcaption>
          </figure>
        }
        breadcrumb="New Year, New Career"
        eyebrow="New year, new career"
        intro="Make 2027 the year you start a career in dentistry. Roseville Dental Academy trains beginners for the front office and for chairside dental assisting, with January classes on the calendar."
        title={
          <>
            New year, <em>new career.</em>
          </>
        }
      />

      <section
        aria-labelledby="new-year-front-office"
        className="ac-section ac-band-ink"
        data-rda-new-year-feature="front-office"
      >
        <div className="ac-container ac-front-fit">
          <div>
            <p className="ac-eyebrow">Featured for January</p>
            <h2 className="ac-h2" id="new-year-front-office">
              Start 2027 at the <em>dental front desk.</em>
            </h2>
            <StartBadge {...frontOfficeStart} />
            <p className="ac-lede">{frontOfficeProgram.blurb}</p>
            <div className="ac-hero-actions">
              <Link className="ac-btn ac-btn-primary" href={`${NEW_YEAR_FRONT_OFFICE_PATH}#quick-sign-up`}>
                Request front desk details <ArrowRight aria-hidden="true" />
              </Link>
              <Link className="ac-btn ac-btn-secondary" href={NEW_YEAR_FRONT_OFFICE_PATH}>
                See the front desk new year page
              </Link>
            </div>
          </div>
          <ul className="ac-front-benefits">
            <li>
              <CalendarDays aria-hidden="true" />
              <div>
                <h3 className="ac-h3">
                  {facts.duration}
                  {frontOfficeStart.hasDate ? `, starts ${frontOfficeStart.label}` : ""}
                </h3>
                <p>
                  {facts.format.charAt(0).toUpperCase() + facts.format.slice(1)}. Tuition is {facts.tuition}.
                </p>
              </div>
            </li>
            <li>
              <Users aria-hidden="true" />
              <div>
                <h3 className="ac-h3">Built for beginners</h3>
                <p>{frontOfficeProgram.faqs[0].answer}</p>
              </div>
            </li>
            <li>
              <BriefcaseBusiness aria-hidden="true" />
              <div>
                <h3 className="ac-h3">Externship and certificate</h3>
                <p>
                  {facts.externship}, then {facts.completion.charAt(0).toLowerCase() + facts.completion.slice(1)}.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="choose-your-path-heading" className="ac-section" id="choose-your-path">
        <div className="ac-container">
          <div className="ac-heading">
            <p className="ac-eyebrow">Two ways into dentistry</p>
            <h2 className="ac-h2" id="choose-your-path-heading">
              Choose the path that <em>fits you.</em>
            </h2>
            <p className="ac-lede">
              Prefer the front desk, working with patients from the front of the office, or chairside work with the dental team? Both
              programs welcome beginners.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <article className="ac-front-topic flex flex-col" data-rda-new-year-path="front-office">
              <Image
                alt="Two dental office team members reviewing patient paperwork together at a desk."
                className="mb-4 h-auto w-full rounded-xl object-cover"
                height={600}
                sizes="(max-width: 768px) 100vw, 45vw"
                src="/assets/live/programs/front-office-hero.jpg"
                width={1200}
              />
              <p className="ac-eyebrow">Front office</p>
              <h3 className="ac-h3">{frontOfficeProgram.name}</h3>
              <StartBadge {...frontOfficeStart} />
              <p className="ac-body">{frontOfficeProgram.blurb}</p>
              <p className="ac-body">
                <strong>{facts.duration}</strong> · <strong>{facts.tuition}</strong>
              </p>
              <div className="ac-hero-actions mt-auto">
                <Link className="ac-btn ac-btn-primary" href={NEW_YEAR_FRONT_OFFICE_PATH}>
                  Explore front desk <ArrowRight aria-hidden="true" />
                </Link>
                <Link className="ac-inline-link" href={frontOfficeProgram.path}>
                  Full program details
                </Link>
              </div>
            </article>
            <article className="ac-front-topic flex flex-col" data-rda-new-year-path="dental-assisting">
              <Image
                alt={newYearDentalAssisting.image.alt}
                className="mb-4 h-auto w-full rounded-xl object-cover"
                height={600}
                sizes="(max-width: 768px) 100vw, 45vw"
                src={newYearDentalAssisting.image.src}
                width={1200}
              />
              <p className="ac-eyebrow">Chairside</p>
              <h3 className="ac-h3">{newYearDentalAssisting.name}</h3>
              <StartBadge {...daStart} />
              <p className="ac-body">{newYearDentalAssisting.blurb}</p>
              <p className="ac-body">
                <strong>{newYearDentalAssisting.duration}</strong> · <strong>{newYearDentalAssisting.price}</strong>
              </p>
              <div className="ac-hero-actions mt-auto">
                <Link className="ac-btn ac-btn-primary" href={newYearDentalAssisting.href}>
                  Explore dental assisting <ArrowRight aria-hidden="true" />
                </Link>
                {studentPublicEnrollCtas("dental-assisting-program").map((cta) => (
                  <StudentEnrollCta key={cta.href} {...cta} courseId="dental-assisting-program" />
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby="new-year-topics" className="ac-section ac-section-tight">
        <div className="ac-container">
          <div className="ac-heading">
            <p className="ac-eyebrow">What front desk students learn</p>
            <h2 className="ac-h2" id="new-year-topics">
              Office skills you can <em>use on day one.</em>
            </h2>
          </div>
          <div className="ac-front-topics">
            {frontOfficeProgram.topics.map((topic, index) => (
              <article className="ac-front-topic" key={topic.title}>
                <span className="ac-eyebrow">0{index + 1}</span>
                <h3 className="ac-h3">{topic.title}</h3>
                <p className="ac-body">{topic.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="new-year-questions" className="ac-section">
        <div className="ac-container ac-front-faq">
          <div className="ac-heading">
            <p className="ac-eyebrow">Before you begin</p>
            <h2 className="ac-h2" id="new-year-questions">
              Planning your <em>2027 start.</em>
            </h2>
            <p className="ac-body">
              Read the guide:{" "}
              <Link className="ac-inline-link" href={GUIDE_PATH}>
                New year, new career: starting a dental career in 2027
              </Link>
            </p>
          </div>
          <FaqList faqs={getNewYearHubFaqs()} label="New year questions" />
        </div>
      </section>

      <LiveSignupSection
        interestOptions={campaignInterestOptions(true)}
        heading="Ask about January classes"
        pagePath={NEW_YEAR_HUB_PATH}
        sourceLabel="New Year, New Career"
      />
    </main>
  );
}

export function NewYearFrontOfficePage() {
  const frontOfficeStart = getNewYearStart("dental-front-desk-program");

  return (
    <main className="ac-page" data-rda-new-year-page="front-office" id="rda-main-content">
      <PageHero
        actions={
          <>
            <a className="ac-btn ac-btn-primary" href="#quick-sign-up">
              Request front desk details <ArrowRight aria-hidden="true" />
            </a>
            <PhoneButton />
            {studentPublicEnrollCtas("dental-front-desk-program").map((cta) => (
              <StudentEnrollCta key={cta.href} {...cta} courseId="dental-front-desk-program" />
            ))}
          </>
        }
        aside={
          <figure className="ac-front-photo">
            <Image
              alt="Two dental office team members reviewing patient paperwork together at a desk."
              height={600}
              priority
              sizes="(max-width: 900px) 100vw, 45vw"
              src="/assets/live/programs/front-office-hero.jpg"
              width={1200}
            />
            <figcaption>
              {frontOfficeStart.hasDate ? `Next class starts ${frontOfficeStart.label}.` : frontOfficeStart.label}
            </figcaption>
          </figure>
        }
        breadcrumb="Front Desk"
        eyebrow="New year, new career · Front office"
        intro={`Start 2027 in the dental front office. The ${facts.duration.replace(" weeks", "-week")} ${frontOfficeProgram.name} is built for people with little to no dental experience.`}
        title={
          <>
            New year, new career at the <em>dental front desk.</em>
          </>
        }
      />

      <section aria-labelledby="fo-new-year-facts" className="ac-section ac-section-tight">
        <div className="ac-container">
          <div className="ac-heading">
            <StartBadge {...frontOfficeStart} />
            <h2 className="ac-h2" id="fo-new-year-facts">
              Your front office start, <em>at a glance.</em>
            </h2>
          </div>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Next start", frontOfficeStart.label],
              ["Length", facts.duration],
              ["Tuition", facts.tuition],
              ["Externship", "One day at a dental office"],
            ].map(([label, value]) => (
              <div className="ac-front-topic" key={label}>
                <dt className="ac-eyebrow">{label}</dt>
                <dd className="ac-h3 mt-2">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="ac-body mt-6">{facts.format.charAt(0).toUpperCase() + facts.format.slice(1)}.</p>
        </div>
      </section>

      <section aria-labelledby="fo-new-year-topics" className="ac-section ac-section-tight">
        <div className="ac-container">
          <div className="ac-heading">
            <p className="ac-eyebrow">Practical office skills</p>
            <h2 className="ac-h2" id="fo-new-year-topics">
              Be the person patients <em>count on.</em>
            </h2>
          </div>
          <div className="ac-front-topics">
            {frontOfficeProgram.topics.map((topic, index) => (
              <article className="ac-front-topic" key={topic.title}>
                <span className="ac-eyebrow">0{index + 1}</span>
                <h3 className="ac-h3">{topic.title}</h3>
                <p className="ac-body">{topic.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="fo-new-year-finish" className="ac-section ac-band-ink">
        <div className="ac-container ac-front-fit">
          <div>
            <p className="ac-eyebrow">How it ends</p>
            <h2 className="ac-h2" id="fo-new-year-finish">
              Finish with an externship and a <em>certificate.</em>
            </h2>
            <p className="ac-lede">
              Every student completes {facts.externship.toLowerCase()}. When you finish, you receive{" "}
              {facts.completion.charAt(0).toLowerCase() + facts.completion.slice(1)}. Completing the course does not
              guarantee employment.
            </p>
            <Link className="ac-inline-link" href={frontOfficeProgram.path}>
              See the full front desk program page <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ul className="ac-front-benefits">
            <li>
              <Sparkles aria-hidden="true" />
              <div>
                <h3 className="ac-h3">Small classes</h3>
                <p>Personal attention and hands-on support from experienced dental office managers.</p>
              </div>
            </li>
            <li>
              <Users aria-hidden="true" />
              <div>
                <h3 className="ac-h3">Beginner-friendly</h3>
                <p>{frontOfficeProgram.faqs[0].answer}</p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="fo-new-year-questions" className="ac-section">
        <div className="ac-container ac-front-faq">
          <div className="ac-heading">
            <p className="ac-eyebrow">Before you begin</p>
            <h2 className="ac-h2" id="fo-new-year-questions">
              A few things you may be <em>wondering.</em>
            </h2>
            <p className="ac-body">
              Considering chairside work instead?{" "}
              <Link className="ac-inline-link" href={newYearDentalAssisting.href}>
                Explore the Dental Assisting Program.
              </Link>{" "}
              <Link className="ac-inline-link" href={NEW_YEAR_HUB_PATH}>
                Back to New year, new career.
              </Link>
            </p>
          </div>
          <FaqList faqs={getNewYearFrontOfficeFaqs()} label="Front desk questions" />
        </div>
      </section>

      <LiveSignupSection
        compact
        defaultInterests={["Front Office Program"]}
        heading="Request front desk program details"
        interestOptions={campaignInterestOptions(false)}
        pagePath={NEW_YEAR_FRONT_OFFICE_PATH}
        sourceLabel="New Year Front Office"
      />
    </main>
  );
}
