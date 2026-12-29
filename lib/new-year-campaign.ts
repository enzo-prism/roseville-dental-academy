import { dentalAssistingProgram } from "@/lib/academy-catalog";
import { activeScheduleSnapshot, type CourseScheduleId } from "@/lib/course-schedule";
import { frontOfficeProgram } from "@/lib/front-office-program";
import { buildSeoLandingRoute } from "@/lib/local-seo-pages";
import type { LiveRoute } from "@/lib/live-route-data";
import type { SeoFaq } from "@/lib/local-seo-pages";

// "New year, new career" campaign (Dec 16, 2026 RDA + Enzo sync): a hub landing
// page plus a Front Office landing page, since the Front Office class starts
// January 9, 2027. Copy reuses facts from lib/front-office-program.ts and
// lib/academy-catalog.ts. Start dates come from the published Class dates feed
// (lib/course-schedule.ts). Every start-date mention on the campaign pages and
// guide (badges, meta descriptions, FAQs, FAQPage JSON-LD) is derived from
// getNewYearStart, so copy never contradicts the badges. The Front Office start
// falls back to the published first class day only for the committed
// development fixture, when it has no Front Office date and that published day
// is still on or after the schedule cutoff. A dashboard feed with no Front
// Office date (including an empty feed) asks admissions instead.

export const NEW_YEAR_HUB_PATH = "/new-year-new-career";
export const NEW_YEAR_FRONT_OFFICE_PATH = "/new-year-new-career/front-office";
export const NEW_YEAR_GUIDE_SLUG = "new-year-new-career-dental-career-2027";

export type NewYearStart = {
  /** Human label such as "January 9, 2027", or an admissions prompt. */
  label: string;
  /** True when the label is a real open start date from the feed or published facts. */
  hasDate: boolean;
};

const ASK_ADMISSIONS = "Ask admissions for the next start date";
export const ADMISSIONS_CONFIRMS_START = "Admissions confirms the next start date";

export const FRONT_OFFICE_FIRST_CLASS_ISO = "2027-01-09";

function longDateLabel(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  });
}

// Reads the active snapshot (the bundled Class dates file, or a test override),
// the same source the schedule helpers use.
export function getNewYearStart(courseId: CourseScheduleId): NewYearStart {
  const snapshot = activeScheduleSnapshot();
  const rows = snapshot.entries
    .filter(
      (entry) =>
        entry.courseId === courseId &&
        /^\d{4}-\d{2}-\d{2}$/.test(entry.isoDate) &&
        (entry.status === "open" || entry.status === "full"),
    )
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  const open = rows.find((entry) => entry.isoDate >= snapshot.reviewedOn && entry.status === "open");
  if (open) return { hasDate: true, label: longDateLabel(open.isoDate) };
  // Fallback only for the committed development fixture when it has no Front
  // Office rows at all. A dashboard feed with no Front Office rows (an empty
  // feed intentionally removes all class dates) and rows that are all elapsed
  // or full mean there is no published open class, so ask admissions instead.
  if (
    courseId === "dental-front-desk-program" &&
    snapshot.source === "committed" &&
    rows.length === 0 &&
    FRONT_OFFICE_FIRST_CLASS_ISO >= snapshot.reviewedOn
  ) {
    return { hasDate: true, label: longDateLabel(FRONT_OFFICE_FIRST_CLASS_ISO) };
  }
  return { hasDate: false, label: ASK_ADMISSIONS };
}

const frontOfficeWeeks = frontOfficeProgram.facts.duration.replace(" weeks", "-week");

export const newYearHubRoute = buildSeoLandingRoute(
  NEW_YEAR_HUB_PATH,
  "new-year-new-career",
  "New Year, New Career: Start Dental Training in 2027 | Roseville Dental Academy",
  "Start 2027 with a new career in dentistry. The Dental Front Desk program starts January 2027, and the 9-week Dental Assisting Program has January start dates in Roseville.",
);

// Built per render so the description follows the live Front Office start.
export function getNewYearFrontOfficeRoute(): LiveRoute {
  const start = getNewYearStart("dental-front-desk-program");
  const startCopy = start.hasDate
    ? `starts ${start.label}`
    : "has a start date that admissions confirms";
  return buildSeoLandingRoute(
    NEW_YEAR_FRONT_OFFICE_PATH,
    "new-year-new-career-front-office",
    "New Year, New Career: Dental Front Desk Program | Roseville Dental Academy",
    `Begin a dental front office career in 2027. Roseville Dental Academy's ${frontOfficeWeeks} beginner ${frontOfficeProgram.name} (${frontOfficeProgram.facts.tuition}) ${startCopy}.`,
  );
}

// Sitemap and llms.txt only need the path, title, and flags, which never change.
export const newYearFrontOfficeRoute: LiveRoute = getNewYearFrontOfficeRoute();

function hubFirstStartAnswer(): string {
  const frontOffice = getNewYearStart("dental-front-desk-program");
  const dentalAssisting = getNewYearStart("dental-assisting-program");
  const frontOfficeCopy = frontOffice.hasDate
    ? `The ${frontOfficeProgram.name} starts ${frontOffice.label}.`
    : `${ADMISSIONS_CONFIRMS_START} for the ${frontOfficeProgram.name}.`;
  const dentalAssistingCopy = dentalAssisting.hasDate
    ? `The next open ${dentalAssistingProgram.name} start is ${dentalAssisting.label}.`
    : `${ADMISSIONS_CONFIRMS_START} for the ${dentalAssistingProgram.name}.`;
  return `${frontOfficeCopy} ${dentalAssistingCopy} Admissions confirms current availability.`;
}

export function getNewYearHubFaqs(): SeoFaq[] {
  return [
    {
      question: "Which program starts first in 2027?",
      answer: hubFirstStartAnswer(),
    },
    {
      question: "Do I need dental experience to start?",
      answer:
        "No. The front desk program is designed for people with little to no dental experience, and the Dental Assisting Program is a complete program with no experience needed.",
    },
    {
      question: "What is the difference between front desk and dental assisting?",
      answer:
        "The front desk program focuses on receptionist and administrative skills such as phones, scheduling, insurance basics, and HIPAA. The Dental Assisting Program is a separate course focused on chairside skills and clinical training.",
    },
    {
      question: "How do I get started?",
      answer:
        "Send the form on this page or call us. For the front desk program, we invite you for a tour so you can sign up in person. Sending the form does not enroll you, and no payment is collected here.",
    },
  ];
}

/** Front Office start sentence shared by the campaign FAQs and the guide. */
export function frontOfficeNextStartSentence(): string {
  const start = getNewYearStart("dental-front-desk-program");
  return start.hasDate
    ? `The next class starts ${start.label}`
    : ADMISSIONS_CONFIRMS_START;
}

const FRONT_OFFICE_SCHEDULE_FAQ_INDEX = 1;

// The static frontOfficeProgram FAQ hardcodes the published Jan 9 first class
// day, so the campaign page swaps in the live start. /dental-front-desk-program
// keeps its own static copy.
export function getNewYearFrontOfficeFaqs(): SeoFaq[] {
  const base = frontOfficeProgram.faqs.slice(0, 4).map((faq, index) =>
    index === FRONT_OFFICE_SCHEDULE_FAQ_INDEX
      ? {
          question: faq.question,
          answer: faq.answer.replace(
            `The next class starts ${frontOfficeProgram.facts.firstClassDay} and runs`,
            `${frontOfficeNextStartSentence()}. The program runs`,
          ),
        }
      : { question: faq.question, answer: faq.answer },
  );
  return [
    ...base,
    {
      question: "How do I sign up for the January class?",
      answer:
        "Send the form below or call us, and we'll invite you for a tour so you can sign up in person. Sending the form does not enroll you, and no payment is collected here.",
    },
  ];
}

export const newYearDentalAssisting = {
  href: dentalAssistingProgram.href,
  name: dentalAssistingProgram.name,
  blurb: dentalAssistingProgram.blurb,
  duration: dentalAssistingProgram.duration,
  price: dentalAssistingProgram.price,
  image: dentalAssistingProgram.image,
} as const;
