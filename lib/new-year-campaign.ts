import { dentalAssistingProgram } from "@/lib/academy-catalog";
import { getUpcomingCourseSchedule, type CourseScheduleId } from "@/lib/course-schedule";
import { frontOfficeProgram } from "@/lib/front-office-program";
import { buildSeoLandingRoute } from "@/lib/local-seo-pages";
import type { SeoFaq } from "@/lib/local-seo-pages";

// "New year, new career" campaign (Dec 16, 2026 RDA + Enzo sync): a hub landing
// page plus a Front Office landing page, since the Front Office class starts
// January 9, 2027. Copy reuses facts from lib/front-office-program.ts and
// lib/academy-catalog.ts. Start dates come from the published Class dates feed
// (lib/course-schedule.ts); the Front Office start falls back to the published
// first class day only when the feed has no Front Office entries at all.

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

export function getNewYearStart(courseId: CourseScheduleId): NewYearStart {
  const upcoming = getUpcomingCourseSchedule(courseId);
  const open = upcoming.find((entry) => entry.status !== "full");
  if (open) return { hasDate: true, label: open.date };
  if (upcoming.length === 0 && courseId === "dental-front-desk-program") {
    return { hasDate: true, label: frontOfficeProgram.facts.firstClassDay };
  }
  return { hasDate: false, label: ASK_ADMISSIONS };
}

export const newYearHubRoute = buildSeoLandingRoute(
  NEW_YEAR_HUB_PATH,
  "new-year-new-career",
  "New Year, New Career: Start Dental Training in 2027 | Roseville Dental Academy",
  "Start 2027 with a new career in dentistry. The Dental Front Desk program starts January 2027, and the 9-week Dental Assisting Program has January start dates in Roseville.",
);

export const newYearFrontOfficeRoute = buildSeoLandingRoute(
  NEW_YEAR_FRONT_OFFICE_PATH,
  "new-year-new-career-front-office",
  "New Year, New Career: Dental Front Desk Program | Roseville Dental Academy",
  `Begin a dental front office career in 2027. Roseville Dental Academy's ${frontOfficeProgram.facts.duration.replace(" weeks", "-week")} beginner ${frontOfficeProgram.name} (${frontOfficeProgram.facts.tuition}) starts ${frontOfficeProgram.facts.firstClassDay}.`,
);

export const newYearHubFaqs: SeoFaq[] = [
  {
    question: "Which program starts first in 2027?",
    answer: `The ${frontOfficeProgram.name} starts ${frontOfficeProgram.facts.firstClassDay}. See the dates on this page for the next open Dental Assisting Program start; admissions confirms current availability.`,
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

export const newYearFrontOfficeFaqs: SeoFaq[] = [
  ...frontOfficeProgram.faqs.slice(0, 4),
  {
    question: "How do I sign up for the January class?",
    answer:
      "Send the form below or call us, and we'll invite you for a tour so you can sign up in person. Sending the form does not enroll you, and no payment is collected here.",
  },
];

export const newYearDentalAssisting = {
  href: dentalAssistingProgram.href,
  name: dentalAssistingProgram.name,
  blurb: dentalAssistingProgram.blurb,
  duration: dentalAssistingProgram.duration,
  price: dentalAssistingProgram.price,
  image: dentalAssistingProgram.image,
} as const;
