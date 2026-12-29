import {
  CANCELLATION_POLICY_SUMMARY,
  CLINICAL_OUTSIDE_SITE_REQUIREMENT,
} from "@/lib/academy-policies";
import { certificationCourses, daLectureAnswer, daTuitionAnswer, dentalAssistingProgram } from "@/lib/academy-catalog";
import { dentalAssistingRegistrationFormHref } from "@/lib/site-data";
import { frontOfficeProgram } from "@/lib/front-office-program";
import {
  NEW_YEAR_GUIDE_SLUG,
  frontOfficeNextStartSentence,
  getNewYearStart,
} from "@/lib/new-year-campaign";
import {
  CERTIFICATE_EXPIRATION_FAQ_QUESTION,
  getCertificateExpirationAnswer,
} from "@/lib/certificate-expiration";
import { courseScheduleNote, getAvailableCourseDateList, type CourseScheduleId } from "@/lib/course-schedule";
import {
  INFECTION_CONTROL_EMPLOYER_FAQ_ANSWER,
  INFECTION_CONTROL_EMPLOYER_FAQ_QUESTION,
  INFECTION_CONTROL_REQUIREMENT_INTRO,
  INFECTION_CONTROL_REQUIREMENT_ITEMS,
  INFECTION_CONTROL_REQUIREMENT_OFFICE_NOTE,
} from "@/lib/infection-control-requirement";
import { radiationSafetyPrerequisites } from "@/lib/live-course-content";
import type { LiveRoute } from "@/lib/live-route-data";
import { SITE_NAME } from "@/lib/site-metadata";

// Data-driven, indexable resource/guide hub. Mirrors the synthetic-route pattern
// used by lib/journey-roadmap-data.ts: each article and the hub expose a
// `LiveRoute` so they render inside the shared <LiveShell> and appear in the
// sitemap. These pages target informational + local search intent (how to become
// a dental assistant, cost, timeline, RDA path, local demand) and link down to the
// commercial course pages to funnel organic visitors toward enrollment.

export const RESOURCES_BASE_PATH = "/resources";

export const RESOURCES_HUB_TITLE =
  "Dental Assisting Career Guides & Resources | Roseville Dental Academy";
export const RESOURCES_HUB_DESCRIPTION =
  "Free guides on becoming a dental assistant in California — how to start, what school costs, how long it takes, the RDA path, and dental assistant pay in the Sacramento area.";

export type ResourceArticleSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  /** Ordered list, for real sequences only. */
  steps?: string[];
  table?: ResourceTable;
  /** Contextual next steps shown at the end of the section. */
  links?: { href: string; label: string }[];
};

/** The first cell of each row is its row header. */
export type ResourceTable = {
  caption: string;
  columns: string[];
  rows: string[][];
  note?: string;
};

export type ResourceFaq = {
  question: string;
  answer: string;
};

export type ResourceRelatedCourse = {
  href: string;
  label: string;
  blurb: string;
};

export type ResourceArticle = {
  slug: string;
  title: string;
  h1: string;
  description: string;
  category: string;
  readMinutes: number;
  datePublished: string;
  dateModified: string;
  heroImage: {
    src: string;
    alt: string;
  };
  intro: string;
  keyTakeaways: string[];
  sections: ResourceArticleSection[];
  faqs: ResourceFaq[];
  relatedCourses: ResourceRelatedCourse[];
  relatedSlugs: string[];
  showCertificateExpiration?: boolean;
  sources?: { label: string; href: string }[];
};

const DA_PROGRAM_COURSE: ResourceRelatedCourse = {
  href: "/dental-assisting-program",
  label: "9-Week Dental Assisting Program",
  blurb:
    "Hands-on, 210-hour training with lectures, chairside practice, a 64-hour internship, and resume and job assistance.",
};

const BLS_COURSE: ResourceRelatedCourse = {
  href: "/bls-cpr-1",
  label: "BLS / CPR Certification",
  blurb: "3-hour initial or renewal Basic Life Support course for dental healthcare providers.",
};

const INFECTION_CONTROL_COURSE: ResourceRelatedCourse = {
  href: "/infection-control",
  label: "Infection Control (IC189)",
  blurb: "California Dental Board approved 8-hour course option (IC189). Confirm current requirements for your role.",
};

const RADIATION_SAFETY_COURSE: ResourceRelatedCourse = {
  href: "/radiation-safety",
  label: "Radiation Safety & X-Ray (X1036)",
  blurb: "32-hour board-approved course to become x-ray certified for chairside imaging.",
};

const CORONAL_POLISH_COURSE: ResourceRelatedCourse = {
  href: "/coronal-polish",
  label: "Coronal Polish (CP148)",
  blurb: "12-hour board-approved certification course on the RDA pathway.",
};

const SEALANTS_COURSE: ResourceRelatedCourse = {
  href: "/sealants",
  label: "Pit & Fissure Sealants (PF186)",
  blurb: "16-hour board-approved certification course for eligible dental assistants and RDAs.",
};

const FRONT_DESK_COURSE: ResourceRelatedCourse = {
  href: frontOfficeProgram.path,
  label: frontOfficeProgram.name,
  blurb:
    "8-week beginner dental receptionist and front desk training ($2,495) with evening Zoom lectures, Saturday office training, and a 1-day externship.",
};

const boardApplicationSource = {
  label: "Dental Board of California RDA application pathways and required courses",
  href: "https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml",
};

const boardCertificateNoticeSource = {
  label: "Dental Board: July 2025 application certificate notice (PDF)",
  href: "https://www.dbc.ca.gov/formspubs/20250701_rda.pdf",
};

const boardRenewalSource = {
  label: "Dental Board of California: license renewal dates and fees",
  href: "https://www.dbc.ca.gov/licensees/dental_auxiliaries.shtml",
};

const admissionsAndBoardSources = [
  { label: "Academy registration form with course prices (PDF)", href: dentalAssistingRegistrationFormHref },
  boardApplicationSource,
];

// Prices always come from the course catalog so guides cannot drift from it.
function certificatePrice(id: CourseScheduleId): string {
  return certificationCourses.find((course) => course.id === id)?.price ?? "Ask admissions";
}

function certificateSummary(id: CourseScheduleId): string {
  const course = certificationCourses.find((entry) => entry.id === id);
  return course ? `${course.duration}, ${course.price}` : "Ask admissions";
}

const certificatePricesLowToHigh = certificationCourses
  .map((course) => course.price)
  .sort((a, b) => Number(a.replace(/\D/g, "")) - Number(b.replace(/\D/g, "")));
const lowestCertificatePrice = certificatePricesLowToHigh[0];
const highestCertificatePrice = certificatePricesLowToHigh[certificatePricesLowToHigh.length - 1];

function courseOutcome(id: CourseScheduleId): string {
  switch (id) {
    case "bls-cpr-1":
      return "Current BLS card for dental offices and applications";
    case "infection-control":
      return "Board-approved Infection Control certificate";
    case "radiation-safety":
      return "Certificate to take dental X-rays";
    default:
      return "Certificate for the RDA application";
  }
}

export const resourceArticles: ResourceArticle[] = [
  {
    slug: "how-to-become-a-dental-assistant-in-california",
    title:
      "How to Become a Dental Assistant in California (2027 Guide)",
    h1: "How to Become a Dental Assistant in California",
    description:
      "No license is needed to start as a dental assistant in California. See the steps, courses, certificates and costs, and how to move up to RDA.",
    category: "Career Guide",
    readMinutes: 8,
    datePublished: "2026-07-12",
    dateModified: "2026-12-22",
    sources: [
      ...admissionsAndBoardSources,
      { label: "U.S. Bureau of Labor Statistics: dental assistant job outlook", href: "https://www.bls.gov/ooh/healthcare/dental-assistants.htm" },
      { label: "O*NET OnLine: dental assistant wages in California (BLS data, May 2025)", href: "https://www.onetonline.org/link/localwages/31-9091.00?st=CA" },
    ],
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/programs/dental-assisting-chairside.jpg",
      alt: "Instructor guiding a student through chairside dental assisting practice in Roseville, California.",
    },
    intro:
      "You do not need a state license to start as a dental assistant in California. Most beginners take a short hands-on program, complete the safety training their role requires, and apply for entry-level jobs. A Registered Dental Assistant (RDA) license is a later step with its own requirements.",
    keyTakeaways: [
      "An unlicensed dental assistant does not hold an RDA license, but training requirements still apply. Confirm the current Infection Control and Dental Practice Act requirements for the role before duties with potential exposure to infectious materials.",
      "A career-focused training program shortens the learning curve by teaching chairside skills, x-ray safety, and workflow before you ever apply for a job.",
      "A California RDA license requires a separate application. The Board lists multiple qualifying pathways with their own education, experience and examination requirements.",
    ],
    sections: [
      {
        id: "what-a-dental-assistant-does",
        heading: "What a dental assistant actually does",
        paragraphs: [
          "Dental assistants keep the clinical side of a dental office running. They seat and prepare patients, pass instruments chairside, take and process dental x-rays (once certified), maintain infection control, sterilize instruments, take impressions, and help patients understand their treatment.",
          "In California, the duties you are allowed to perform depend on your status. An unlicensed dental assistant handles basic supportive tasks, while a Registered Dental Assistant (RDA) can perform additional allowable duties after licensure.",
        ],
      },
      {
        id: "unlicensed-vs-rda",
        heading: "Unlicensed dental assistant vs. Registered Dental Assistant",
        paragraphs: [
          "Most people begin as an unlicensed dental assistant. This is the entry point that lets you earn income and build the chairside experience California later counts toward RDA licensure.",
          "The RDA credential is issued by the Dental Board of California and expands the duties you can legally perform. It is not required to start working, but it raises your earning potential and career options.",
        ],
        bullets: [
          "Unlicensed dental assistant: entry-level, with training requirements that depend on duties and current California rules. Confirm the applicable Infection Control and Dental Practice Act requirements before starting clinical duties.",
          "Registered Dental Assistant (RDA): applicants follow a qualifying Board pathway, document the required training and complete the applicable examination.",
        ],
      },
      {
        id: "step-by-step",
        heading: "How do you become a dental assistant, step by step?",
        paragraphs: [
          "There is no single mandated route, but this order works well for people starting without experience.",
        ],
        steps: [
          "Complete a hands-on dental assisting program to learn chairside skills, terminology and workflow.",
          "Confirm the Infection Control and Dental Practice Act training that applies to your role. The academy offers a Board-approved 8-hour Infection Control option.",
          "Get BLS/CPR certified, which many dental offices ask for.",
          "Take a Radiation Safety course if you want to take dental X-rays.",
          "Apply for entry-level dental assistant jobs and start building chairside experience.",
          "When you are eligible, complete the RDA-track courses and apply for a license.",
        ],
        links: [{ href: "/resources/how-to-get-rda-license-california", label: "RDA license requirements and fees" }],
      },
      {
        id: "certificates",
        heading: "What certificates do dental assistants need?",
        paragraphs: [
          "It depends on your duties and on whether you are applying for a license. This table shows what each course is for.",
        ],
        table: {
          caption: "Dental assistant courses and when they matter",
          columns: ["Course", "When it matters", "Length and price here"],
          rows: [
            ["Radiation Safety", "Before you take dental X-rays, and for an RDA application", certificateSummary("radiation-safety")],
            ["Infection Control", "Rules depend on your role, and it is required for an RDA application", certificateSummary("infection-control")],
            ["BLS/CPR", "Often requested by dental offices, and required for an RDA application", certificateSummary("bls-cpr-1")],
            ["Coronal Polish", "RDA application", certificateSummary("coronal-polish")],
            ["Pit & Fissure Sealants", "RDA application", certificateSummary("sealants")],
          ],
        },
      },
      {
        id: "training-options",
        heading: "Do you need a training program?",
        paragraphs: [
          "California does not require a formal program to work as an unlicensed dental assistant, but most offices strongly prefer candidates who already have hands-on training. A focused program compresses months of on-the-job trial and error into a few weeks and helps you walk in job-ready.",
          `${daTuitionAnswer} ${daLectureAnswer}`,
        ],
      },
      {
        id: "official-requirements",
        heading: "Verify current requirements with the Dental Board",
        paragraphs: [
          "Dental assisting rules, required courses, and certificate timing windows can change. Always confirm the current requirements directly with the Dental Board of California before you register for a course or apply for licensure.",
          "The Dental Board publishes the official duties, required-course lists, and RDA application steps on its website at dbc.ca.gov.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you need a license to be a dental assistant in California?",
        answer:
          "No. You can start as an unlicensed dental assistant without a state license. A Registered Dental Assistant (RDA) license is a separate, later step. Before clinical duties, confirm current Infection Control and Dental Practice Act training requirements for the role. The academy offers a Board-approved eight-hour Infection Control option; a license or permit application can have additional requirements.",
      },
      {
        question: "How do I start as a dental assistant with no experience?",
        answer:
          "Most people with no experience begin with a short, hands-on dental assisting training program that teaches chairside skills, then apply for entry-level roles. Roseville Dental Academy's 9-week program includes a 64-hour internship plus resume and job assistance to help you get hired.",
      },
      {
        question: "Is dental assisting a good career in California?",
        answer:
          "It can be a good fit if you like hands-on work with people and want to start in healthcare quickly. The Bureau of Labor Statistics projects 7% national job growth from 2025 to 2035. The Sacramento-Roseville-Folsom median is $28.16 an hour, across all experience levels.",
      },
      {
        question: "What is the difference between a dental assistant and an RDA?",
        answer:
          "A dental assistant (unlicensed) performs basic chairside support and can begin without a state license. A Registered Dental Assistant (RDA) is licensed by the Dental Board of California, can perform additional allowable duties, and typically earns more. The education and experience requirements depend on the licensing pathway.",
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, INFECTION_CONTROL_COURSE, RADIATION_SAFETY_COURSE],
    relatedSlugs: [
      "how-to-get-rda-license-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
      "dental-assisting-school-cost-california",
      "rda-vs-dental-assistant-california",
      "accelerated-dental-assisting-vs-community-college-sacramento",
    ],
  },
  {
    slug: "dental-assisting-school-cost-california",
    title: `Dental Assistant School Cost in California (${dentalAssistingProgram.price})`,
    h1: "How Much Does Dental Assistant School Cost in California?",
    description:
      `See a full tuition and fee breakdown: ${dentalAssistingProgram.price} for a 9-week program in Roseville, certificate course prices, and California RDA license fees.`,
    category: "Cost & Tuition",
    readMinutes: 6,
    datePublished: "2026-07-12",
    dateModified: "2026-12-22",
    sources: [...admissionsAndBoardSources, boardRenewalSource],
    heroImage: {
      src: "/assets/live/drive/typodont-practice.jpg",
      alt: "Dental assisting student practicing on a typodont during hands-on training.",
    },
    intro:
      `Dental assistant school has no set price in California, because each school sets its own tuition. At Roseville Dental Academy, tuition is ${dentalAssistingProgram.price} for a nine-week, 210-hour program that includes chairside training and a 64-hour internship. Certificate courses are listed separately, from ${lowestCertificatePrice} to ${highestCertificatePrice} each.`,
    keyTakeaways: [
      `Program tuition: ${dentalAssistingProgram.price} for 9 weeks and 210 hours. The 64-hour internship is part of that total.`,
      `Certificate courses: ${lowestCertificatePrice} to ${highestCertificatePrice} each, and you register for the ones you need.`,
      "State license fees come later and go to the Dental Board, not the school. The RDA application fee is $120.",
    ],
    sections: [
      {
        id: "cost-ranges",
        heading: "Dental assistant program and course prices",
        paragraphs: ["Your total depends on what you register for. These are the academy's current prices."],
        table: {
          caption: "Roseville Dental Academy tuition and course prices",
          columns: ["Program or course", "Length", "Price"],
          rows: [dentalAssistingProgram, ...certificationCourses].map((course) => [
            course.name,
            course.duration.replace(" · ", ", "),
            course.price,
          ]),
        },
        links: [
          { href: "/dental-assisting-program", label: "See the 9-week program and start dates" },
          { href: "/rda-certification-courses", label: "Compare the individual certificate courses" },
        ],
      },
      {
        id: "whats-included",
        heading: "What does the nine-week tuition cover?",
        paragraphs: [daTuitionAnswer, "Students also get help preparing a resume and applying for dental office jobs."],
      },
      {
        id: "license-fees",
        heading: "What will I pay the state if I apply for an RDA license later?",
        paragraphs: [
          "You do not need these fees to start as an unlicensed dental assistant. They apply if you later seek a Registered Dental Assistant (RDA) license, and they are paid outside the academy.",
        ],
        table: {
          caption: "California RDA fees listed by the Dental Board",
          columns: ["Fee", "Amount", "When you pay it"],
          rows: [
            ["RDA application", "$120, nonrefundable", "When you apply"],
            ["License renewal", "$100", "Every two years"],
            ["Late renewal penalty", "$50", "More than 30 days after expiration"],
          ],
          note: "The exam vendor and fingerprinting providers may charge their own fees. Check current amounts before you apply.",
        },
        links: [{ href: "/resources/how-to-get-rda-license-california", label: "How to get a California RDA license" }],
      },
      {
        id: "hidden-costs",
        heading: "What should I ask a school before paying?",
        paragraphs: ["Ask any school for the total for your selected class, and get the answers in writing."],
        bullets: [
          "Which certificates, if any, are included in my registration?",
          "Will I need to pay separately for scrubs, instruments or lab materials?",
          "What payment arrangements are available for this class?",
          "What is the cancellation and refund policy?",
          "How many hours are hands-on, and is an internship included?",
        ],
      },
    ],
    faqs: [
      { question: "How much does dental assistant school cost in California?", answer: `Each school sets its tuition. Roseville Dental Academy charges ${dentalAssistingProgram.price} for its nine-week, 210-hour entry-level program, which includes a 64-hour internship.` },
      { question: "Does Roseville tuition include X-ray, Infection Control and CPR certificates?", answer: daTuitionAnswer },
      { question: "How much is the dental X-ray course?", answer: `The 32-hour Radiation Safety course (X1036) costs ${certificatePrice("radiation-safety")} at Roseville Dental Academy. Clinical patient and prerequisite requirements apply, so review them before booking.` },
      { question: "Can I pay in installments?", answer: "Ask admissions which payment arrangements are available for your course and start date before you register." },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, INFECTION_CONTROL_COURSE, BLS_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
      "accelerated-dental-assisting-vs-community-college-sacramento",
    ],
  },
  {
    slug: "how-long-does-it-take-to-become-a-dental-assistant",
    title: "How Long Is Dental Assistant School in California? (9 Weeks)",
    h1: "How Long Is Dental Assistant School in California?",
    description:
      "9 weeks, 210 hours, one class day a week: see the weekly schedule in Roseville, plus how long X-ray certification and a California RDA license take.",
    category: "Career Guide",
    readMinutes: 5,
    datePublished: "2026-07-12",
    dateModified: "2026-12-22",
    sources: admissionsAndBoardSources,
    heroImage: {
      src: "/assets/live/drive/chairside-coaching-closeup.jpg",
      alt: "Student practicing chairside dental assisting skills with instructor support.",
    },
    intro:
      "Dental assistant school takes 9 weeks at Roseville Dental Academy: 210 hours, including a 64-hour internship, with one class day and one assigned internship day each week. Program lengths vary by school. A California Registered Dental Assistant (RDA) license is a separate, later step, and its work-experience pathway takes at least 15 months.",
    keyTakeaways: [
      "Entry-level program: 9 weeks and 210 hours, with one scheduled class day a week.",
      "Dental X-ray certification: a separate 32-hour Radiation Safety course.",
      "RDA license by work experience: at least 15 months and 1,280 hours of qualifying work, plus the required courses and exam.",
    ],
    sections: [
      {
        id: "timeline-at-a-glance",
        heading: "How long does each step take?",
        paragraphs: ["Each row is a separate step. You do not need all of them to start working as an unlicensed dental assistant."],
        table: {
          caption: "Dental assistant training and licensing timelines",
          columns: ["Step", "Time", "What it leads to"],
          rows: [
            ["Dental Assisting Program", "9 weeks, 210 hours", "Entry-level dental assistant applications"],
            ...certificationCourses.map((course) => [course.name, course.duration, courseOutcome(course.id)]),
            ["RDA work-experience pathway", "At least 15 months and 1,280 hours", "Eligibility to apply for the RDA license"],
            ["RDA application review", "Up to 30 days", "Board decision on a complete application"],
          ],
        },
      },
      {
        id: "weekly-schedule",
        heading: "How many days a week is dental assistant school?",
        paragraphs: [
          "At Roseville Dental Academy you attend one class day a week. Monday, Friday and Saturday are separate class schedules, and you pick one. You also complete one assigned internship day a week, which adds up to 64 hours.",
          `The Saturday schedule can suit people who work on weekdays, but confirm how your internship day would fit. ${daLectureAnswer}`,
        ],
        links: [{ href: "/dental-assisting-program", label: "Check upcoming program dates" }],
      },
      {
        id: "rda-timeline",
        heading: "How long does it take to become an RDA in California?",
        paragraphs: [
          "The Board's work-experience pathway requires at least 15 months and 1,280 hours of qualifying work. Other pathways have different requirements, so check the Board's list before you plan a licensing date.",
          "You also need the required course certificates, an approved application, a fingerprint check and a passing score on the RDA Combined Written and Law and Ethics Examination.",
        ],
        links: [{ href: "/resources/how-to-get-rda-license-california", label: "Compare all seven RDA pathways" }],
      },
      {
        id: "what-affects-timeline",
        heading: "What can speed up or slow down your timeline?",
        paragraphs: ["Your own timeline depends on a few things you can plan for."],
        bullets: [
          "The next open class date and which weekly schedule fits you.",
          "How soon you get hired and start logging qualifying work hours.",
          "Whether you take RDA-track courses (Coronal Polish, Sealants, Radiation Safety) while you work.",
          "Whether your certificates are still recent enough on the day you apply.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long does it take to become a dental assistant in California?",
        answer:
          "Roseville Dental Academy's entry-level program takes 9 weeks and 210 hours. Confirm the Infection Control and Dental Practice Act training that applies to your role before clinical work.",
      },
      {
        question: "How many hours a week is dental assistant school?",
        answer:
          "Plan for one class day and one assigned internship day each week for 9 weeks, plus coursework. The full program is 210 hours, including the 64-hour internship. Admissions can confirm exact class hours for your schedule.",
      },
      {
        question: "How long does it take to become an RDA in California?",
        answer:
          "The Board's work-experience pathway requires at least 15 months and 1,280 hours of qualifying work, plus the applicable courses and examination. Other pathways differ. Verify current requirements with the Dental Board of California.",
      },
      {
        question: "Can I work while I go to dental assistant school?",
        answer:
          "Many schedules can work, because class meets one day a week on a Monday, Friday or Saturday. You also need one assigned internship day each week, so talk to admissions about your availability before you register.",
      },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, RADIATION_SAFETY_COURSE, CORONAL_POLISH_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "how-to-get-rda-license-california",
      "dental-assisting-school-cost-california",
    ],
  },
  {
    slug: "rda-vs-dental-assistant-california",
    title: "What Is an RDA? RDA vs. Dental Assistant in California",
    h1: "What Is an RDA? RDA vs. Dental Assistant in California",
    description:
      "RDA stands for Registered Dental Assistant, a California license. Compare RDA, DA and RDAEF duties, requirements and X-ray rules side by side.",
    category: "Career Guide",
    readMinutes: 6,
    datePublished: "2026-07-12",
    dateModified: "2026-12-22",
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/courses/bls-hands-on.jpg",
      alt: "Dental assisting students practicing clinical skills during certification training.",
    },
    intro:
      "RDA stands for Registered Dental Assistant. In California it is a license issued by the Dental Board that lets you perform more duties than an unlicensed dental assistant (DA). You can start as a DA without a license. An RDA applicant qualifies through a Board pathway, documents required courses and passes a state exam.",
    keyTakeaways: [
      "A dental assistant (DA) is unlicensed and performs basic supportive procedures under a dentist's supervision.",
      "A Registered Dental Assistant (RDA) holds a state license, may do everything a DA may do, and has additional duties.",
      "An RDA in Extended Functions (RDAEF) holds a further license for more advanced procedures.",
    ],
    sections: [
      {
        id: "side-by-side",
        heading: "DA vs. RDA vs. RDAEF at a glance",
        paragraphs: ["All three roles work under a licensed dentist. The Board's duties table sets the supervision level for each procedure."],
        table: {
          caption: "California dental assisting roles compared",
          columns: ["", "Dental assistant (DA)", "RDA", "RDAEF"],
          rows: [
            ["State license", "No", "Yes", "Yes, a further license"],
            ["How you qualify", "No license pathway. Training rules depend on your duties", "Board pathway, required courses and exam", "Built on the RDA license, with more education and an exam"],
            ["Typical scope", "Basic supportive procedures", "DA duties plus additional duties, such as temporary crowns and sealants", "RDA duties plus advanced procedures, such as final impressions"],
            ["Dental X-rays", "Only after a Board-approved radiation safety course", "Same course requirement", "Same course requirement"],
          ],
        },
      },
      {
        id: "dental-assistant",
        heading: "What can an unlicensed dental assistant do?",
        paragraphs: [
          "An unlicensed dental assistant performs basic supportive dental procedures under the supervision of a licensed dentist. Taking dental X-rays requires a Board-approved radiation safety course first.",
          "Confirm the current Infection Control and Dental Practice Act training rules for your role before clinical work. The academy offers a Board-approved eight-hour Infection Control option.",
        ],
        links: [{ href: "/dental-assisting-program", label: "Start with the 9-week Dental Assisting Program" }],
      },
      {
        id: "rda",
        heading: "What does an RDA do?",
        paragraphs: [
          "An RDA may perform every duty an unlicensed dental assistant may perform, plus additional duties listed by the Board. Examples include placing temporary crowns, applying bleaching agents and applying pit and fissure sealants.",
          "To qualify, you need an eligible pathway, such as a Board-approved RDA program or at least 15 months and 1,280 hours of qualifying work. You also need the required course certificates and a passing score on the RDA Combined Written and Law and Ethics Examination.",
        ],
        links: [{ href: "/resources/how-to-get-rda-license-california", label: "See RDA requirements, courses and fees" }],
      },
      {
        id: "rdaef",
        heading: "What is an RDAEF?",
        paragraphs: [
          "A Registered Dental Assistant in Extended Functions (RDAEF) is licensed for more advanced procedures under California rules. It builds on the RDA license and requires further approved education and examination.",
        ],
      },
      {
        id: "how-to-move-up",
        heading: "How do I move from DA to RDA?",
        paragraphs: [
          "Many people start as a dental assistant, build qualifying work experience and take the required courses along the way. The career roadmap shows each step in order, from training through the exam.",
        ],
        links: [
          { href: "/journey", label: "Follow the DA to RDA roadmap" },
          { href: "/rda-certification-courses", label: "Compare RDA certification courses" },
        ],
      },
    ],
    faqs: [
      {
        question: "What does RDA stand for in dental?",
        answer:
          "RDA stands for Registered Dental Assistant. In California, it is a license issued by the Dental Board of California.",
      },
      {
        question: "What is the difference between a DA and an RDA in California?",
        answer:
          "A dental assistant (DA) is an unlicensed role limited to basic supportive procedures. A Registered Dental Assistant (RDA) is licensed by the Dental Board of California and can perform additional duties. RDA applicants need a qualifying pathway, specific course certificates and a passing exam score.",
      },
      {
        question: "What courses do you need to become an RDA in California?",
        answer:
          "The Board lists Radiation Safety, Coronal Polishing, Pit and Fissure Sealants, Infection Control, the California Dental Practice Act and current Basic Life Support. Requirements can change, so verify the current list with the Dental Board of California.",
      },
      {
        question: "Is an RDA the same as a dental hygienist?",
        answer:
          "No. A Registered Dental Hygienist (RDH) holds a different license with its own education requirements. Dental assisting training does not qualify you as a hygienist.",
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [
      CORONAL_POLISH_COURSE,
      SEALANTS_COURSE,
      RADIATION_SAFETY_COURSE,
      {
        href: frontOfficeProgram.path,
        label: frontOfficeProgram.name,
        blurb: "Prefer administrative work? Compare front desk training in patient communication, scheduling and insurance with clinical dental assisting.",
      },
    ],
    relatedSlugs: [
      "how-to-get-rda-license-california",
      "course-certificates-vs-rda-license-renewal-california",
      "how-to-become-a-dental-assistant-in-california",
      "dental-assistant-salary-sacramento",
    ],
    sources: [
      { label: "Dental Board of California: table of permitted duties (PDF)", href: "https://dbc.ca.gov/formspubs/pub_permitted_duties.pdf" },
      { label: "Dental Board of California: dental auxiliary duties FAQ", href: "https://dbc.ca.gov/consumers/dental_auxiliaries_faqs.shtml" },
      boardApplicationSource,
    ],
  },
  {
    slug: "how-to-get-rda-license-california",
    title: "How to Get an RDA License in California (2027 Requirements)",
    h1: "How to Get an RDA License in California",
    description:
      "California RDA license requirements in one place: the seven Board pathways, required courses and hours, the $120 application fee, and the exam.",
    category: "Licensing Guide",
    readMinutes: 7,
    datePublished: "2026-12-22",
    dateModified: "2026-12-22",
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/courses/rda-june-2026/coronal-polish-student.jpg",
      alt: "Student polishing teeth on a typodont during coronal polish practice.",
    },
    intro:
      "To get a Registered Dental Assistant (RDA) license in California, you qualify through one of the Dental Board's pathways, complete the required courses, submit an application with a $120 fee, clear a fingerprint check, and pass the RDA Combined Written and Law and Ethics Examination. The work-experience pathway requires at least 15 months and 1,280 hours.",
    keyTakeaways: [
      "The Board lists seven ways to qualify. A school program is not the only one.",
      "Six course areas are on the Board's list, and several certificates have age limits on the day you apply.",
      "The application fee is $120 and nonrefundable. Allow up to 30 days for processing.",
    ],
    sections: [
      {
        id: "steps",
        heading: "What are the steps to become an RDA?",
        paragraphs: ["Read the whole list first, because the timing of your courses matters."],
        steps: [
          "Pick the Board pathway that matches your education and work history.",
          "Finish the required courses and keep every certificate.",
          "Apply online through BreEZe or by mail, with the $120 fee and the forms for your pathway.",
          "Wait for the Live Scan Request Form, which the Board provides once it has processed your application. Then get fingerprinted for the DOJ and FBI checks.",
          "After the Board approves you, schedule and pass the RDA Combined Written and Law and Ethics Examination with PSI.",
        ],
      },
      {
        id: "pathways",
        heading: "Who qualifies for an RDA license?",
        paragraphs: ["You need to meet one of these pathways, not all of them. Check the Board's page for the full wording and forms."],
        table: {
          caption: "Dental Board pathways to an RDA license",
          columns: ["Pathway", "Main requirement"],
          rows: [
            ["Board-approved RDA program", "Graduate from a program the Board has approved"],
            ["Work experience", "At least 15 months and 1,280 hours of qualifying work"],
            ["Other education plus work", "Eligible education and work that together total 15 months and 1,280 hours"],
            ["DANB certification", "Current Certified Dental Assistant (CDA) credential"],
            ["Alternative Dental Assisting Program", "At least 500 hours of classroom and lab work, plus 300 clinical hours"],
            ["Preceptorship", "At least 500 clinical hours, plus 300 hours of coursework"],
            ["Registered dental hygienist", "Hygiene license issued on or after January 1, 2006"],
          ],
          note: `Finishing ${SITE_NAME}'s 9-week program does not by itself qualify you for an RDA license. It prepares you for entry-level work, where you can begin building experience.`,
        },
      },
      {
        id: "required-courses",
        heading: "Which courses do RDA applicants need?",
        paragraphs: [
          `${SITE_NAME} teaches five of the six. The Dental Practice Act course is taken with another approved provider, and it is a prerequisite for several of our classes.`,
        ],
        table: {
          caption: "Required courses for a California RDA application",
          columns: ["Course", "Hours", "Certificate age limit", "Price here"],
          rows: [
            ["Radiation Safety", "32", "10 years", certificatePrice("radiation-safety")],
            ["Coronal Polishing", "12", "5 years", certificatePrice("coronal-polish")],
            ["Pit and Fissure Sealants", "16", "5 years", certificatePrice("sealants")],
            ["Infection Control", "8", "2 years", certificatePrice("infection-control")],
            ["California Dental Practice Act", "2", "2 years", "Not offered"],
            ["Basic Life Support (BLS)", "3 at the academy", "Must be current", certificatePrice("bls-cpr-1")],
          ],
          note: "Age limits count back from your application date.",
        },
        links: [
          { href: "/rda-certification-courses", label: "See course order, prerequisites and dates" },
          { href: "/resources/california-dental-practice-act-course", label: "About the Dental Practice Act course" },
        ],
      },
      {
        id: "fees-and-timing",
        heading: "How much does an RDA license cost, and how long does it take?",
        paragraphs: [
          "The Board's application fee is $120 and nonrefundable. Fingerprinting, the exam and any courses you still need are separate costs.",
          "The Board says to allow up to 30 days for processing. Applications can be treated as abandoned if you do not fix a deficiency within one year or take the exam within two years, so respond quickly to any notice.",
        ],
      },
      {
        id: "after-licensure",
        heading: "What happens after you are licensed?",
        paragraphs: [
          "An RDA license renews every two years. Your first renewal is exempt from continuing education. After that, plan on 25 units per renewal period.",
        ],
        links: [{ href: "/resources/course-certificates-vs-rda-license-renewal-california", label: "RDA renewal: CE units, fees and steps" }],
      },
    ],
    faqs: [
      {
        question: "Can I become an RDA in California without going to school?",
        answer:
          "Yes, through the work-experience pathway. It requires at least 15 months and 1,280 hours of qualifying work as a dental assistant. You still need the required course certificates and a passing exam score.",
      },
      {
        question: "How much is the RDA application fee in California?",
        answer:
          "The Dental Board lists a $120 nonrefundable application fee. Exam, fingerprinting and course costs are separate.",
      },
      {
        question: "What test do you take to become an RDA?",
        answer:
          "The RDA Combined Written and Law and Ethics Examination, which is given by the testing company PSI after the Board approves your application.",
      },
      {
        question: "Does the 9-week Dental Assisting Program make me an RDA?",
        answer:
          "No. It prepares you for an entry-level dental assistant role. The RDA license is a separate Dental Board process with its own pathway, courses and exam.",
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [RADIATION_SAFETY_COURSE, CORONAL_POLISH_COURSE, SEALANTS_COURSE, INFECTION_CONTROL_COURSE],
    relatedSlugs: [
      "rda-vs-dental-assistant-california",
      "course-certificates-vs-rda-license-renewal-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
    ],
    sources: [boardApplicationSource, boardCertificateNoticeSource, boardRenewalSource],
  },
  {
    slug: "dental-assistant-salary-sacramento",
    title: "Dental Assistant Salary in Sacramento & Roseville (2027)",
    h1: "Dental Assistant Salary in Sacramento and Roseville",
    description:
      "Dental assistants in the Sacramento-Roseville area earn a median of $28.16 an hour. Compare the federal pay ranges with California and the U.S.",
    category: "Local Guide",
    readMinutes: 5,
    datePublished: "2026-07-12",
    dateModified: "2026-12-22",
    heroImage: {
      src: "/assets/live/photos/img-5918-2.jpg",
      alt: "Roseville Dental Academy graduates holding certificates outside the academy.",
    },
    intro:
      "Dental assistants in the Sacramento-Roseville-Folsom area earn a median of $28.16 an hour, or about $58,580 a year, according to May 2025 federal wage data. That is above the California median of $24.09. The figures cover all experience levels and include licensed RDAs, so expect a first job to pay less than the median.",
    keyTakeaways: [
      "Sacramento-Roseville-Folsom median: $28.16 an hour (May 2025).",
      "The middle half of local dental assistants earn between $23.04 and $30.45 an hour.",
      "These are survey figures for people already working, not a starting-pay promise. Confirm pay with each employer.",
    ],
    sections: [
      {
        id: "pay-table",
        heading: "How much do dental assistants make near Sacramento?",
        paragraphs: [
          "The U.S. Bureau of Labor Statistics surveys employers and reports hourly pay by percentile. At the 25th percentile, a quarter of dental assistants earn less and three quarters earn more.",
        ],
        table: {
          caption: "Dental assistant hourly pay, May 2025",
          columns: ["Area", "Median", "10th percentile", "25th percentile", "75th percentile", "90th percentile"],
          rows: [
            ["Sacramento-Roseville-Folsom", "$28.16", "$22.04", "$23.04", "$30.45", "$33.96"],
            ["Yuba City", "$24.05", "$18.86", "$21.83", "$28.68", "$29.67"],
            ["California", "$24.09", "$18.65", "$22.25", "$29.17", "$35.43"],
            ["United States", "$23.11", "$17.85", "$21.32", "$27.93", "$29.93"],
          ],
          note: "Source: BLS Occupational Employment and Wage Statistics, via O*NET OnLine. Covers all dental assistants, licensed and unlicensed.",
        },
      },
      {
        id: "starting-pay",
        heading: "What will a new dental assistant earn?",
        paragraphs: [
          "The federal survey does not report starting pay separately. New assistants usually sit toward the lower end of a local range, and offers depend on the office, your schedule and your certificates.",
          "Before you accept a job, ask about the hourly rate, guaranteed hours, benefits and when pay is reviewed.",
        ],
      },
      {
        id: "raise-your-pay",
        heading: "How can you increase your earning potential?",
        paragraphs: ["Being qualified for more duties gives you more to offer an office. The survey does not show how much each certificate adds."],
        bullets: [
          "Complete a Radiation Safety course so you can take dental X-rays.",
          "Take Coronal Polish and Pit & Fissure Sealants courses on the RDA pathway.",
          "Earn a Registered Dental Assistant (RDA) license for a broader scope of duties.",
          "Build chairside experience and keep your certificates current.",
        ],
        links: [
          { href: "/resources/how-to-get-rda-license-california", label: "How to get an RDA license" },
          { href: "/rda-certification-courses", label: "See RDA certification courses" },
        ],
      },
      {
        id: "local-demand",
        heading: "Are dental assistants in demand?",
        paragraphs: [
          "Nationally, yes. The Bureau of Labor Statistics projects 7% growth in dental assistant jobs from 2025 to 2035, with about 53,000 openings a year. Local openings change from month to month.",
          `${SITE_NAME} trains students in Roseville and helps them with resumes and job applications.`,
        ],
        links: [
          { href: "/dental-assisting-school/sacramento", label: "Training near Sacramento" },
          { href: "/dental-assisting-school/folsom", label: "Training near Folsom" },
          { href: "/dental-assisting-school/yuba-city", label: "Training near Yuba City" },
        ],
      },
    ],
    faqs: [
      {
        question: "How much do dental assistants make in Sacramento?",
        answer:
          "The median is $28.16 an hour in the Sacramento-Roseville-Folsom area, or about $58,580 a year, according to May 2025 Bureau of Labor Statistics data. The middle half earn between $23.04 and $30.45 an hour.",
      },
      {
        question: "How much do dental assistants make in California?",
        answer:
          "The California median is $24.09 an hour, or about $50,110 a year, according to May 2025 Bureau of Labor Statistics data. Pay varies by region, employer and experience.",
      },
      {
        question: "Do RDAs make more than dental assistants?",
        answer:
          "The federal survey combines licensed and unlicensed dental assistants, so it cannot show the difference. An RDA license lets you perform more duties, which can help when you apply for jobs or discuss pay.",
      },
      {
        question: "Is there demand for dental assistants?",
        answer:
          "Yes, nationally. The Bureau of Labor Statistics projects 7% job growth from 2025 to 2035 and about 53,000 openings a year.",
      },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, RADIATION_SAFETY_COURSE, CORONAL_POLISH_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "how-to-get-rda-license-california",
      "dental-assisting-school-cost-california",
    ],
    sources: [
      { label: "O*NET OnLine: dental assistant wages in California (BLS data, May 2025)", href: "https://www.onetonline.org/link/localwages/31-9091.00?st=CA" },
      { label: "U.S. Bureau of Labor Statistics: dental assistant job outlook", href: "https://www.bls.gov/ooh/healthcare/dental-assistants.htm" },
    ],
  },
  {
    slug: "california-8-hour-infection-control-requirement",
    title: "California Infection Control Training for Dental Assistants",
    h1: "California Infection Control Training Options for Dental Assistants",
    description:
      "Review role-specific California Infection Control rules, office records, and Roseville's Board-approved 8-hour IC189 course option.",
    category: "Compliance Guide",
    readMinutes: 4,
    datePublished: "2026-09-23",
    dateModified: "2026-12-07",
    heroImage: {
      src: "/assets/live/courses/rda-june-2026/infection-control-operatory.jpg",
      alt: "Roseville Dental Academy student practicing infection control in a dental operatory.",
    },
    intro: INFECTION_CONTROL_REQUIREMENT_INTRO,
    keyTakeaways: [...INFECTION_CONTROL_REQUIREMENT_ITEMS],
    sections: [
      {
        id: "what-changed",
        heading: "Check current requirements before choosing training",
        paragraphs: [
          "California's Infection Control training rules have changed. Do not assume that every unlicensed dental assistant must take the same course or that an older guide lists every current option.",
          "The academy offers the Board-approved eight-hour IC189 course. Confirm the training that applies to your duties and any license or permit application directly with the Dental Board of California.",
        ],
      },
      {
        id: "who-it-applies-to",
        heading: "Start with the assistant's role",
        paragraphs: [
          "Review whether the person is an unlicensed dental assistant or is applying for an RDA license or another permit. The qualifying training and documentation may differ.",
          "Before duties involving potential exposure to blood, saliva, or other potentially infectious materials, confirm that the required training has been completed. Check existing completion records against the current rules rather than assuming a repeat course is needed.",
        ],
      },
      {
        id: "employer-responsibility",
        heading: "Review your team's training records",
        paragraphs: [INFECTION_CONTROL_REQUIREMENT_OFFICE_NOTE],
        bullets: [
          "List each assistant's role and duties, including new hires and part-time staff.",
          "Review the training documentation in each personnel file.",
          "Confirm that the completed training qualifies under the current rules for that role.",
          "Check any separate course requirements for a license or permit application.",
          "Keep the supporting documentation on file.",
        ],
      },
      {
        id: "infection-control-vs-dental-practice-act",
        heading: "Infection Control and Dental Practice Act are separate",
        paragraphs: [
          "The Dental Practice Act course covers California dental law. Infection Control training covers infection prevention. Confirm the current requirements for both rather than treating one as a substitute for the other.",
        ],
      },
      {
        id: "taking-the-course",
        heading: `Taking the 8-hour course at ${SITE_NAME}`,
        paragraphs: [
          `${SITE_NAME}'s Infection Control course is listed by the Dental Board under provider number IC189. It runs 8 hours in Roseville and combines didactic, laboratory, and clinical instruction with precourse work, competencies, and a written exam. Students need current BLS certification through AHA or ARC plus a 2-hour Dental Practice Act certification before class.`,
          `Upcoming Infection Control dates: ${getAvailableCourseDateList("infection-control")}. ${courseScheduleNote} Offices can register one new hire or a whole team by calling 916-888-9821.`,
        ],
      },
      {
        id: "verify-with-the-board",
        heading: "Verify current requirements with the Dental Board",
        paragraphs: [
          "Confirm the current training rules and approved course listings directly with the Dental Board of California at dbc.ca.gov. This guide describes the academy's course and helps you prepare questions; it does not determine an individual's eligibility to perform dental duties or apply for a credential.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is the 8-hour course the only Infection Control training option for every dental assistant?",
        answer:
          "No. The Board-approved 8-hour course is one option for unlicensed dental assistants, and current law may allow other qualifying options. Requirements for a license or permit application can differ. Verify the current rules for your role with the Dental Board of California.",
      },
      {
        question: "Can a new dental assistant start clinical duties before completing training?",
        answer:
          "Before duties involving potential exposure to blood, saliva, or other potentially infectious materials, the employer should confirm that the assistant has completed the training required for their role under current California rules.",
      },
      {
        question: INFECTION_CONTROL_EMPLOYER_FAQ_QUESTION,
        answer: INFECTION_CONTROL_EMPLOYER_FAQ_ANSWER,
      },
      {
        question: "Does the 2-hour Dental Practice Act course replace Infection Control training?",
        answer:
          "No. Dental Practice Act and Infection Control cover different subjects. Check the current requirements for each course and your role with the Dental Board.",
      },
      {
        question: "Where can dental assistants near Sacramento take the 8-hour Infection Control course?",
        answer:
          "Roseville Dental Academy offers the Dental Board approved 8-hour Infection Control course (provider IC189) in Roseville, serving offices across the Sacramento region. Call 916-888-9821 to confirm the next open date and register.",
      },
    ],
    relatedCourses: [INFECTION_CONTROL_COURSE, BLS_COURSE, DA_PROGRAM_COURSE],
    relatedSlugs: [
      "california-dental-practice-act-course",
      "how-to-get-dental-xray-certified-california",
      "course-certificates-vs-rda-license-renewal-california",
    ],
  },
  {
    slug: "course-certificates-vs-rda-license-renewal-california",
    title: "RDA License Renewal in California: CE Units, Fees & Steps",
    h1: "RDA License Renewal in California: CE Units, Fees and Steps",
    description:
      "Renew a California RDA license every two years with 25 CE units and a $100 fee. See mandatory courses, due dates, late fees and what does not count.",
    category: "Licensing Guide",
    readMinutes: 6,
    datePublished: "2026-10-29",
    dateModified: "2026-12-22",
    heroImage: {
      src: "/assets/live/programs/dental-assisting-chairside.jpg",
      alt: "Dental assisting instruction at Roseville Dental Academy.",
    },
    intro:
      "A California RDA license renews online every two years. You need 25 continuing education (CE) units from the renewal period, including Infection Control, the California Dental Practice Act and Basic Life Support, and the fee is $100. Your first renewal is exempt from the CE requirement.",
    keyTakeaways: [
      "25 CE units every two years, and no CE for your first renewal.",
      "The $100 renewal is paid online through BreEZe. A $50 late fee applies after 30 days.",
      "A course completion certificate records training. It does not issue or renew a license, so confirm CE approval before you pay for a class.",
    ],
    sections: [
      {
        id: "renewal-at-a-glance",
        heading: "What do you need to renew an RDA license?",
        paragraphs: ["The Board generally sends a reminder about 90 days before your license expires."],
        table: {
          caption: "California RDA renewal requirements",
          columns: ["Requirement", "What the Board lists"],
          rows: [
            ["How often", "Every two years"],
            ["Due date", "Last day of your birth month, in even years if you were born in an even year and odd years if you were born in an odd year"],
            ["Where", "Online through BreEZe"],
            ["Renewal fee", "$100"],
            ["Late fee", "$50 if you renew more than 30 days after expiration"],
            ["Continuing education", "25 units, except for your first renewal"],
          ],
        },
      },
      {
        id: "renewing-an-existing-license",
        heading: "Which CE courses are mandatory?",
        paragraphs: [
          "Three subjects are required in every renewal period that needs CE. The rest of your 25 units can come from other qualifying courses.",
        ],
        table: {
          caption: "Mandatory continuing education for RDA renewal",
          columns: ["Course", "Units", "Good to know"],
          rows: [
            ["Infection Control", "2", "From a Board-approved provider"],
            ["California Dental Practice Act", "2", "From a Board-approved provider"],
            ["Basic Life Support", "Up to 4", "In-person skills practice and testing required"],
          ],
        },
        bullets: [
          "No more than half of your units can come from courses that are not live.",
          "You can earn at most 8 units in one day.",
          "Keep certificates for three renewal periods, because the Board audits licensees at random.",
          "If you were first licensed on or after January 1, 2010, a Pit and Fissure Sealants course is due before your second renewal.",
        ],
        links: [
          { href: "/bls-cpr-1", label: "BLS/CPR class with in-person skills" },
          { href: "/sealants", label: "Pit & Fissure Sealants course" },
        ],
      },
      {
        id: "expired-license",
        heading: "What if your RDA license has expired?",
        paragraphs: [
          "You cannot work as an RDA on an expired license, because the Board treats that as unlicensed practice. Renew before you return to RDA duties.",
          "A license that is not renewed within five years is canceled. Contact the Board about your options if yours is close to that point.",
        ],
      },
      {
        id: "application-certificate-timing",
        heading: "Applying for a new license? Different rules apply",
        paragraphs: [
          "Certificate age limits are for new applications, not renewals. The Board's July 2025 notice covers RDA license, Orthodontic Assistant permit and Dental Sedation Assistant permit applications. Count back from your application date:",
        ],
        bullets: [
          "Dental Practice Act and Infection Control: completed within 2 years.",
          "Coronal Polishing, Pit and Fissure Sealants, and Ultrasonic Scaling: within 5 years.",
          "Radiation Safety: within 10 years.",
          "The notice says these application age limits do not apply to unlicensed dental assistants.",
        ],
        links: [{ href: "/resources/how-to-get-rda-license-california", label: "How to get an RDA license for the first time" }],
      },
      {
        id: "choose-the-right-class",
        heading: "Before you choose a class",
        paragraphs: [
          "The academy's 8-hour Infection Control course (IC189) and a two-unit Infection Control renewal course serve different purposes. Do not assume the 8-hour class automatically meets your renewal CE requirement. Ask admissions to confirm the specific course's purpose, approval and CE eligibility.",
        ],
        bullets: [
          "Write down whether you need job training, an application certificate or renewal CE.",
          "Find your intended application date or current license expiration date.",
          "Match the exact course and provider approval to your goal before registering.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many CE units does an RDA need in California?",
        answer:
          "25 units in each two-year renewal period, including Infection Control, the California Dental Practice Act and Basic Life Support. The first renewal is exempt.",
      },
      {
        question: "How much does it cost to renew an RDA license in California?",
        answer: "The Dental Board lists a $100 renewal fee, plus a $50 delinquency fee if you renew more than 30 days after expiration. Check the current fee in BreEZe before you pay.",
      },
      {
        question: "When does my RDA license expire?",
        answer:
          "On the last day of your birth month, every two years. It falls in even years if you were born in an even year and in odd years if you were born in an odd year.",
      },
      {
        question: "Does a course certificate make me a licensed RDA?",
        answer:
          "No. A certificate documents training. The Dental Board handles license applications and licensure. Review the Board's application checklist for your pathway.",
      },
      {
        question: "Can I assume the academy's 8-hour Infection Control class counts as renewal CE?",
        answer:
          "No. Confirm the specific offering's CE eligibility and provider approval before booking it for renewal.",
      },
    ],
    relatedCourses: [
      BLS_COURSE,
      SEALANTS_COURSE,
      {
        href: "/infection-control",
        label: "8-Hour Infection Control (IC189)",
        blurb: "Read the course details and confirm whether this offering fits your training or application goal.",
      },
    ],
    relatedSlugs: [
      "how-to-get-rda-license-california",
      "rda-vs-dental-assistant-california",
      "bls-cpr-requirements-california-dental-assistants",
    ],
    sources: [
      boardRenewalSource,
      {
        label: "Dental Board: continuing education for license and permit renewal",
        href: "https://dbc.ca.gov/licensees/assistant_continuing_education.shtml",
      },
      boardApplicationSource,
      boardCertificateNoticeSource,
    ],
  },
  {
    slug: "how-to-get-dental-xray-certified-california",
    title: "How to Get Dental X-Ray Certified in California (X1036)",
    h1: "How to Get Dental X-Ray Certified in California",
    description:
      "California 32-hour Dental Radiation Safety (X1036) guide: prerequisites, $695 tuition, clinical patient rules, and 10-year RDA timing.",
    category: "Certification Guide",
    readMinutes: 6,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/drive/xray-chairside.jpg",
      alt: "Roseville Dental Academy students practicing dental x-ray sensor placement.",
    },
    intro:
      "In California, dental assistants must complete a Dental Board of California-approved Radiation Safety course before operating dental radiographic equipment on patients. This guide breaks down the 32-hour course structure, required prerequisites, clinical patient planning, and cost in the Roseville and Sacramento area.",
    keyTakeaways: [
      "Roseville Dental Academy is listed by the Dental Board of California as approved Radiation Safety provider X1036 (32 hours, $695).",
      "Before attending, students need current AHA or ARC BLS/CPR, an 8-hour Infection Control certificate, and a 2-hour California Dental Practice Act certificate. The academy requires that students taking Radiation Safety are not pregnant.",
      "After didactic and laboratory manikin work, clinical training is completed with student-provided patients at the academy's designated clinical site under a licensed dentist.",
    ],
    sections: [
      {
        id: "xray-prerequisites",
        heading: "Prerequisites before you enroll",
        paragraphs: [
          radiationSafetyPrerequisites,
          "Gather copies of your current BLS, 8-hour Infection Control, and Dental Practice Act certificates before registering so you are cleared to attend on day one.",
        ],
      },
      {
        id: "xray-course-structure",
        heading: "What the 32-hour Radiation Safety course covers",
        paragraphs: [
          "Board-approved Radiation Safety courses combine three components: didactic instruction on radiation physics and safety, laboratory practice on dental manikins, and live-patient clinical radiography evaluated under a licensed dentist.",
          `At ${SITE_NAME}, provider X1036 costs $695 for the 32-hour course. ${CANCELLATION_POLICY_SUMMARY}`,
        ],
        bullets: [
          "Radiation biology, safety protocols, and California legal standards.",
          "Digital sensor positioning, bisecting/paralleling techniques, and film/image evaluation.",
          "Manikin lab competencies before transitioning to clinical patients.",
          "Clinical radiographic series on qualified student-provided patients under licensed dentist supervision.",
        ],
      },
      {
        id: "xray-clinical-patients",
        heading: "Planning ahead for the clinical patient portion",
        paragraphs: [
          "One of the most common delays for dental x-ray students is waiting until the last minute to line up qualified clinical patients. Confirm patient eligibility criteria and scheduling windows with admissions before your class starts.",
          CLINICAL_OUTSIDE_SITE_REQUIREMENT,
        ],
      },
      {
        id: "xray-certificate-timing",
        heading: "Does a California dental X-ray certificate expire?",
        paragraphs: [
          "For unlicensed dental assistants, the Dental Board's July 2025 notice states that application-date expiration windows do not apply. However, if you later apply for an RDA license, Orthodontic Assistant permit, or Dental Sedation Assistant permit, your Radiation Safety certificate must have been completed within 10 years of your application date.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long does it take to get dental X-ray certified in California?",
        answer:
          "A Dental Board-approved Radiation Safety course is 32 hours, split across didactic coursework, laboratory manikin practice, and clinical patient imaging. Total calendar time depends on class dates and how quickly you schedule your clinical patients.",
      },
      {
        question: "How much does the Radiation Safety (X-ray) course cost in Roseville?",
        answer: `Roseville Dental Academy's Board-approved Radiation Safety course (provider X1036) is $695. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "Can I complete the clinical portion at my own dental office?",
        answer: CLINICAL_OUTSIDE_SITE_REQUIREMENT,
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [RADIATION_SAFETY_COURSE, INFECTION_CONTROL_COURSE, BLS_COURSE],
    relatedSlugs: [
      "california-dental-practice-act-course",
      "california-8-hour-infection-control-requirement",
      "california-coronal-polish-and-sealants-requirements",
    ],
    sources: [
      {
        label: "Dental Board of California: Approved Radiation Safety Courses (PDF)",
        href: "https://www.dbc.ca.gov/applicants/course_rs.pdf",
      },
      {
        label: "Dental Board of California: RDA Application Requirements",
        href: "https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml",
      },
    ],
  },
  {
    slug: "california-coronal-polish-and-sealants-requirements",
    title: "Coronal Polish & Sealants in California (CP148 & PF186)",
    h1: "Coronal Polish & Pit and Fissure Sealants in California",
    description:
      "California prerequisites, course hours, pricing ($500 / $550), clinical patient rules, and 5-year RDA windows for Coronal Polish and Sealants.",
    category: "Certification Guide",
    readMinutes: 5,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/courses/rda-june-2026/coronal-polish-student.jpg",
      alt: "Roseville Dental Academy student practicing coronal polish on a dental typodont.",
    },
    intro:
      "Coronal Polishing and Pit & Fissure Sealants are two of the core Dental Board of California-approved courses on the Registered Dental Assistant (RDA) pathway. Taking them in the right sequence — and understanding their prerequisites and clinical patient requirements — keeps your RDA application on track.",
    keyTakeaways: [
      "Coronal Polish (provider CP148) is 12 hours ($500) and requires current AHA/ARC BLS, 8-hour Infection Control, and Dental Practice Act certification.",
      "Pit & Fissure Sealants (provider PF186) is 16 hours ($550) and requires Coronal Polish plus BLS, 8-hour Infection Control, and Dental Practice Act certification.",
      "For RDA applications, both Coronal Polishing and Pit & Fissure Sealants certificates must be completed within 5 years of your application date.",
    ],
    sections: [
      {
        id: "sequence-matters",
        heading: "Take Coronal Polish before Pit & Fissure Sealants",
        paragraphs: [
          "Because Coronal Polish is a prerequisite for Pit & Fissure Sealants, plan your dates in order: BLS/CPR and Dental Practice Act first, then 8-hour Infection Control, then Coronal Polish (CP148), and finally Pit & Fissure Sealants (PF186).",
          "Both courses combine didactic study, laboratory typodont work, written evaluation, and clinical practice on qualified human patients.",
        ],
      },
      {
        id: "cp-vs-sealants-comparison",
        heading: "Hours, approval codes, and tuition in Roseville",
        paragraphs: [
          `${SITE_NAME} offers both courses as standalone certifications for eligible dental assistants and RDAs across the Sacramento region.`,
        ],
        bullets: [
          "Coronal Polish (CP148): 12 hours, $500 — didactic, lab, manikin, written exam, and clinical patient requirements.",
          "Pit & Fissure Sealants (PF186): 16 hours, $550 — didactic, lab, typodont, and clinical patient requirements.",
          CANCELLATION_POLICY_SUMMARY,
        ],
      },
      {
        id: "clinical-site-rule",
        heading: "Clinical location and patient planning",
        paragraphs: [
          "Both courses involve clinical procedures on qualified patients. Confirm patient eligibility criteria with admissions ahead of class so you can complete your clinical sign-offs smoothly.",
          CLINICAL_OUTSIDE_SITE_REQUIREMENT,
        ],
      },
    ],
    faqs: [
      {
        question: "Can I take Pit & Fissure Sealants before Coronal Polish?",
        answer:
          "No. Coronal Polish certification is a prerequisite for Roseville Dental Academy's Pit & Fissure Sealants course (PF186), alongside AHA or ARC BLS, 8-hour Infection Control, and Dental Practice Act certification.",
      },
      {
        question: "How long are Coronal Polish and Sealants certificates valid for an RDA application?",
        answer:
          "Under the Dental Board of California's July 2025 notice, Coronal Polishing and Pit & Fissure Sealants certificates must be completed within 5 years of your RDA, OA, or DSA application date. Those expiration dates do not apply to unlicensed dental assistants.",
      },
      {
        question: "Where do students complete the clinical portion?",
        answer: CLINICAL_OUTSIDE_SITE_REQUIREMENT,
      },
    ],
    relatedCourses: [CORONAL_POLISH_COURSE, SEALANTS_COURSE, INFECTION_CONTROL_COURSE],
    relatedSlugs: [
      "rda-vs-dental-assistant-california",
      "course-certificates-vs-rda-license-renewal-california",
      "how-to-get-dental-xray-certified-california",
    ],
    sources: [
      {
        label: "Dental Board of California: Approved Coronal Polishing Courses (PDF)",
        href: "https://www.dbc.ca.gov/applicants/courses_cp.pdf",
      },
      {
        label: "Dental Board of California: Approved Pit and Fissure Sealant Courses (PDF)",
        href: "https://www.dbc.ca.gov/applicants/course_pfs.pdf",
      },
    ],
  },
  {
    slug: "california-dental-practice-act-course",
    title: "2-Hour California Dental Practice Act Course Guide",
    h1: "2-Hour California Dental Practice Act Course: Who Needs It?",
    description:
      "Understand California's 2-hour Dental Practice Act requirement, why it is separate from Infection Control, and how it unlocks X-ray and RDA courses.",
    category: "Compliance Guide",
    readMinutes: 4,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/courses/rda-june-2026/infection-control-operatory.jpg",
      alt: "Dental assisting student reviewing clinical standards in Roseville, California.",
    },
    intro:
      "The 2-hour California Dental Practice Act course is one of the most common prerequisites dental assistants run into when registering for Infection Control, Radiation Safety, Coronal Polish, or Pit & Fissure Sealants. Knowing how it differs from Infection Control saves time when booking classes.",
    keyTakeaways: [
      "The California Dental Practice Act course covers state dental laws, scope of duties, supervision levels, and ethics — it is separate from Infection Control training.",
      "Roseville Dental Academy requires Dental Practice Act certification before attending 8-Hour Infection Control (IC189), Radiation Safety (X1036), Coronal Polish (CP148), and Sealants (PF186).",
      "For RDA, OA, and DSA license or permit applications, the Dental Board requires Dental Practice Act completion within 2 years of your application date.",
    ],
    sections: [
      {
        id: "what-dpa-covers",
        heading: "What the California Dental Practice Act course covers",
        paragraphs: [
          "California's Dental Practice Act sets the legal framework for dental offices: who may perform which procedures, what level of dentist supervision applies, license renewal rules, and reporting obligations.",
          "Because the course focuses on California dental law rather than sterilization or bloodborne pathogens, it does not replace Infection Control training — and Infection Control does not replace Dental Practice Act.",
        ],
      },
      {
        id: "when-you-need-dpa",
        heading: "When dental assistants need Dental Practice Act certification",
        paragraphs: [
          "Check your exact role and goals with the Dental Board of California. In practice, Dental Practice Act comes up at three points in a dental assistant's career:",
        ],
        bullets: [
          "Entry-level employment: confirm the current Dental Practice Act and Infection Control training rules for unlicensed dental assistants before clinical duties.",
          "Course prerequisites: our IC189, X1036, CP148, and PF186 courses require proof of Dental Practice Act certification before attendance.",
          "RDA licensure & renewal: required within 2 years of an RDA application, and 2 units of California Dental Practice Act are part of mandatory continuing education for subsequent 2-year RDA renewals.",
        ],
      },
      {
        id: "verify-provider",
        heading: "Verify your provider and keep certificates organized",
        paragraphs: [
          "Complete your 2-hour Dental Practice Act course through a California Dental Board-approved continuing education provider and save a digital and printed copy of your completion certificate with the exact date and provider number.",
          "If you are scheduling multiple courses at Roseville Dental Academy, call admissions at 916-888-9821 so we can confirm your prerequisite checklist before class.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does the 2-hour Dental Practice Act course replace Infection Control?",
        answer:
          "No. Dental Practice Act covers California dental law and scope of duties, while Infection Control covers infection prevention. Both are separate requirements.",
      },
      {
        question: "Do I need Dental Practice Act before taking Radiation Safety or Infection Control at Roseville Dental Academy?",
        answer:
          "Yes. Roseville Dental Academy requires Dental Practice Act certification (alongside current AHA or ARC BLS) as a prerequisite for 8-Hour Infection Control (IC189), Radiation Safety (X1036), Coronal Polish (CP148), and Sealants (PF186).",
      },
      {
        question: "How long is a Dental Practice Act certificate valid for an RDA application?",
        answer:
          "Under the Dental Board's July 2025 notice, Dental Practice Act and Infection Control certificates must be completed within 2 years of your RDA, OA, or DSA application date.",
      },
    ],
    relatedCourses: [INFECTION_CONTROL_COURSE, RADIATION_SAFETY_COURSE, BLS_COURSE],
    relatedSlugs: [
      "california-8-hour-infection-control-requirement",
      "how-to-get-dental-xray-certified-california",
      "course-certificates-vs-rda-license-renewal-california",
    ],
    sources: [
      {
        label: "Dental Board of California: RDA Application Requirements",
        href: "https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml",
      },
      {
        label: "Dental Board of California: Continuing Education & Mandatory Courses",
        href: "https://dbc.ca.gov/licensees/assistant_continuing_education.shtml",
      },
    ],
  },
  {
    slug: "bls-cpr-requirements-california-dental-assistants",
    title: "BLS / CPR Requirements for California Dental Assistants",
    h1: "BLS / CPR Requirements for California Dental Assistants",
    description:
      "Why California dental assistants need AHA or Red Cross BLS with live skills testing, 2-year renewal rules, and $85 classes in Roseville.",
    category: "Certification Guide",
    readMinutes: 4,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    heroImage: {
      src: "/assets/live/courses/rda-june-2026/bls-cpr-skills.jpg",
      alt: "Students practicing live BLS CPR skills on training manikins in Roseville, California.",
    },
    intro:
      "Not every CPR card satisfies California dental office and Dental Board standards. Knowing the difference between healthcare-provider Basic Life Support (BLS) with live skills testing and online-only CPR courses prevents wasted fees and delayed registrations.",
    keyTakeaways: [
      "California dental licensing and board-approved courses require Basic Life Support (BLS) for Healthcare Providers with a live, in-person skills practice and evaluation — online-only CPR cards are not accepted.",
      "Roseville Dental Academy requires current BLS certification through the American Heart Association (AHA) or American Red Cross (ARC) before IC189, X1036, CP148, and PF186.",
      "Our 3-hour initial or renewal BLS/CPR course in Roseville costs $85 and must be renewed every 2 years.",
    ],
    sections: [
      {
        id: "why-online-only-fails",
        heading: "Why online-only CPR does not qualify",
        paragraphs: [
          "The Dental Board of California requires Basic Life Support training that includes live, in-person skills practice, skills testing, and a written exam. Self-paced online-only CPR certificates without an in-person hands-on evaluation do not meet Dental Board standards for license applications or renewals.",
          "A blended HeartCode BLS option — where cognitive learning happens online followed by an in-person hands-on skills evaluation — is a common alternative when it includes that live evaluation.",
        ],
      },
      {
        id: "aha-vs-arc",
        heading: "AHA vs. American Red Cross for dental assistants",
        paragraphs: [
          "Dental Board-approved courses at Roseville Dental Academy accept current healthcare-provider BLS certification through either the American Heart Association (AHA) or the American Red Cross (ARC).",
          "Keep your BLS card active every 2 years. If your card expires before a class date or license renewal, you will need to complete an initial or renewal BLS course first.",
        ],
      },
      {
        id: "bls-in-roseville",
        heading: "Taking BLS/CPR at Roseville Dental Academy ($85)",
        paragraphs: [
          `Our 3-hour BLS/CPR course for healthcare providers is $85 and meets the Dental Board's live, in-person skills and written exam requirement. ${CANCELLATION_POLICY_SUMMARY}`,
          "Because BLS is the first prerequisite for Infection Control, Radiation Safety, Coronal Polish, and Sealants, many Sacramento-area dental assistants complete it right at our Roseville campus before starting their clinical certifications.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does California accept online-only CPR for dental assistants?",
        answer:
          "No. California Dental Board standards require live, in-person skills practice and testing plus a written exam for Basic Life Support (BLS). Blended formats are only accepted when paired with a live in-person skills evaluation.",
      },
      {
        question: "How much does BLS/CPR cost at Roseville Dental Academy?",
        answer: `Tuition is $85 for the 3-hour initial or renewal BLS/CPR course for healthcare providers. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "How often do I need to renew BLS certification?",
        answer: "Healthcare provider BLS certification must be renewed every 2 years.",
      },
    ],
    relatedCourses: [BLS_COURSE, INFECTION_CONTROL_COURSE, RADIATION_SAFETY_COURSE],
    relatedSlugs: [
      "course-certificates-vs-rda-license-renewal-california",
      "california-8-hour-infection-control-requirement",
      "how-to-get-dental-xray-certified-california",
    ],
    sources: [
      {
        label: "Dental Board of California: Continuing Education & BLS Requirements",
        href: "https://dbc.ca.gov/licensees/assistant_continuing_education.shtml",
      },
    ],
  },
  {
    slug: "how-to-become-a-dental-receptionist-california",
    title: "How to Become a Dental Receptionist in California (2027)",
    h1: "How to Become a Dental Receptionist in California",
    description:
      "Start a dental front desk career in California with no prior dental experience: skills offices look for, training options, and Roseville's 8-week program.",
    category: "Front Desk Guide",
    readMinutes: 5,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    heroImage: {
      src: "/assets/live/drive/certificate-celebration.jpg",
      alt: "Roseville Dental Academy graduates celebrating program completion.",
    },
    intro:
      "You do not need a state clinical license to work at the front desk of a California dental office — but dental practices rely on receptionists who understand scheduling, dental insurance basics, HIPAA privacy, and dental terminology from day one.",
    keyTakeaways: [
      "Dental receptionists and front desk coordinators do not require a California RDA license, making front office work an accessible entry point into healthcare.",
      "Offices look for strong phone communication, appointment scheduling skills, insurance verification basics, HIPAA awareness, and familiarity with tooth numbering and procedure codes.",
      `Roseville Dental Academy's beginner ${frontOfficeProgram.name} runs ${frontOfficeProgram.facts.duration} (${frontOfficeProgram.facts.tuition}) with evening Zoom lectures, Saturday in-office training, and a one-day dental office externship.`,
    ],
    sections: [
      {
        id: "what-front-desk-does",
        heading: "What a dental receptionist actually does each day",
        paragraphs: [
          "The front desk sets the tone for the entire dental practice. Receptionists welcome patients, answer new-patient calls, manage the doctor's and hygienist's schedules, verify insurance eligibility, explain basic treatment plans, protect patient privacy under HIPAA, and keep charts organized.",
          "People coming from retail, hospitality, customer service, or general office administration often transition well into dental front office roles once they learn dental-specific workflows and terminology.",
        ],
      },
      {
        id: "skills-offices-want",
        heading: "Core skills California dental offices look for",
        paragraphs: [
          "While some offices train beginners entirely on the job, candidates who already know core dental front-office fundamentals stand out during interviews:",
        ],
        bullets: frontOfficeProgram.topics.map((topic) => `${topic.title}: ${topic.body}`),
      },
      {
        id: "roseville-front-desk-program",
        heading: "Structured 8-week front desk training near Sacramento",
        paragraphs: [
          `${SITE_NAME} offers a dedicated ${frontOfficeProgram.facts.duration} ${frontOfficeProgram.name} designed specifically for beginners with little to no dental experience. Format: ${frontOfficeProgram.facts.format}. Tuition is ${frontOfficeProgram.facts.tuition}.`,
          `Students complete ${frontOfficeProgram.facts.externship.toLowerCase()} and finish with ${frontOfficeProgram.facts.completion.toLowerCase()}. Completing the course does not guarantee employment.`,
        ],
      },
    ],
    faqs: [
      {
        question: "Do you need a license to be a dental receptionist in California?",
        answer:
          "No. Unlike Registered Dental Assistants (RDAs), dental front desk receptionists perform administrative work and do not require a state dental license.",
      },
      {
        question: "Can I become a dental receptionist with no dental experience?",
        answer:
          "Yes. Customer service and administrative experience translate well, and a beginner-focused front desk program teaches dental phones, scheduling, insurance basics, HIPAA, and procedure codes before you apply.",
      },
      {
        question: "How long is Roseville Dental Academy's Dental Front Desk program?",
        answer: `${frontOfficeProgram.facts.duration} — ${frontOfficeProgram.facts.format}. Tuition is ${frontOfficeProgram.facts.tuition}, and every student completes a one-day dental office externship.`,
      },
    ],
    relatedCourses: [FRONT_DESK_COURSE, DA_PROGRAM_COURSE],
    relatedSlugs: [
      "new-year-new-career-dental-career-2027",
      "dental-front-desk-salary-sacramento",
      "dental-assistant-vs-dental-front-desk",
      "how-to-become-a-dental-assistant-in-california",
    ],
    sources: [
      {
        label: "U.S. Bureau of Labor Statistics: Receptionists Occupational Outlook",
        href: "https://www.bls.gov/ooh/office-and-administrative-support/receptionists.htm",
      },
    ],
  },
  {
    slug: "dental-front-desk-salary-sacramento",
    title: "Dental Receptionist & Front Desk Salary in Sacramento",
    h1: "Dental Receptionist & Front Desk Salary in Sacramento",
    description:
      "Explore what dental front desk receptionists earn in Sacramento and Roseville, what skills raise pay, and how to enter the field.",
    category: "Front Desk Guide",
    readMinutes: 4,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    heroImage: {
      src: "/assets/live/drive/class-group-scrubs.jpg",
      alt: "Roseville Dental Academy students preparing for dental office careers.",
    },
    intro:
      "Dental front desk roles — from receptionist to scheduling coordinator, insurance coordinator, and office manager — offer a clear administrative career ladder in Sacramento and Placer County dental practices.",
    keyTakeaways: [
      "Compensation varies by employer, schedule, and skill set; practices typically pay more for front desk staff who know dental insurance verification, treatment presentation, and scheduling workflows.",
      "Career progression commonly moves from entry-level dental receptionist into treatment coordinator, insurance/billing specialist, or practice manager.",
      "Check current local postings and U.S. Bureau of Labor Statistics regional wage data when comparing offers; training programs do not guarantee specific wages.",
    ],
    sections: [
      {
        id: "what-drives-front-desk-pay",
        heading: "What drives dental front desk pay in Sacramento & Roseville",
        paragraphs: [
          "Across Roseville, Rocklin, Folsom, Citrus Heights, and Sacramento, private practices and multi-doctor offices compete for organized, personable front-desk coordinators who can keep the schedule full and handle patient questions calmly.",
          "Pay tends to climb fastest as you move beyond answering phones into revenue-critical responsibilities:",
        ],
        bullets: [
          "Dental insurance verification, benefits breakdown, and claim follow-up.",
          "Productive block scheduling and recall management.",
          "Treatment plan presentation and financial coordination with patients.",
          "Understanding tooth numbering, CDT procedure codes, and HIPAA compliance.",
        ],
      },
      {
        id: "getting-ready-for-front-desk",
        heading: "Building job-ready skills in 8 weeks",
        paragraphs: [
          `${SITE_NAME}'s ${frontOfficeProgram.name} (${frontOfficeProgram.facts.duration}, ${frontOfficeProgram.facts.tuition}) introduces all six core administrative pillars — phones, scheduling, insurance basics, HIPAA privacy, teeth/procedure codes, and treatment planning — paired with a one-day dental office externship.`,
          "Graduates receive a certificate of completion and access to the academy's jobs and resume boards. Exact starting pay depends on the hiring office and your background.",
        ],
      },
    ],
    faqs: [
      {
        question: "What skills help dental receptionists earn more in Sacramento?",
        answer:
          "Offices typically reward experience with dental insurance verification, claims, treatment planning, productive scheduling, and practice management software.",
      },
      {
        question: "Is dental front desk a full-time or part-time career?",
        answer:
          "Many dental practices in the Sacramento region offer weekday full-time schedules (often four or five days per week), while some offices also hire part-time coordinators.",
      },
      {
        question: "Does the Dental Front Desk program guarantee a job or salary?",
        answer:
          "No. Completing the program provides structured training, a one-day externship, a certificate of completion, and access to the academy's jobs and resume boards, but does not guarantee employment or specific pay.",
      },
    ],
    relatedCourses: [FRONT_DESK_COURSE, DA_PROGRAM_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-receptionist-california",
      "dental-assistant-vs-dental-front-desk",
      "dental-assistant-salary-sacramento",
    ],
    sources: [
      {
        label: "U.S. Bureau of Labor Statistics: Office & Administrative Support Wages",
        href: "https://www.bls.gov/ooh/office-and-administrative-support/receptionists.htm",
      },
    ],
  },
  {
    slug: "dental-assistant-vs-dental-front-desk",
    title: "Dental Assistant vs. Dental Front Desk: Which Fits You?",
    h1: "Dental Assistant vs. Dental Front Desk: Which Career Fits You?",
    description:
      "Compare clinical dental assisting ($2,500, 9 weeks) with dental front desk training ($2,495, 8 weeks): daily work, licensing, and schedules.",
    category: "Front Desk Guide",
    readMinutes: 5,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    heroImage: {
      src: "/assets/live/programs/dental-assisting-chairside.jpg",
      alt: "Dental assisting student practicing chairside technique with an instructor.",
    },
    intro:
      "If you want to work in a dental office without spending years in school, your two fastest entry points are clinical dental assisting and front desk administration. Both play essential roles in every practice — they just suit different strengths.",
    keyTakeaways: [
      "Clinical dental assistants work chairside with the dentist, sterilize instruments, take x-rays (once certified), and can advance to California RDA licensure.",
      "Dental front desk receptionists focus on patient calls, scheduling, insurance basics, treatment coordination, and HIPAA — with no clinical license required.",
      `At Roseville Dental Academy, Dental Assisting is 9 weeks / 210 hours (${dentalAssistingProgram.price}) with a 64-hour internship, while Dental Front Desk is ${frontOfficeProgram.facts.duration} (${frontOfficeProgram.facts.tuition}) with a 1-day externship.`,
    ],
    sections: [
      {
        id: "daily-work-comparison",
        heading: "Day-to-day work: chairside vs. front office",
        paragraphs: [
          "Choose clinical dental assisting if you enjoy hands-on healthcare, working directly with patients in the operatory, passing instruments, taking x-rays, and moving around all day.",
          "Choose dental front desk if you prefer people-first communication, organizing schedules, answering phone calls, explaining insurance benefits, and working at the reception desk rather than chairside.",
        ],
      },
      {
        id: "training-and-licensing-comparison",
        heading: "Training, certifications, and growth paths",
        paragraphs: [
          "Clinical dental assistants follow Dental Board of California training rules (Infection Control, Dental Practice Act, BLS, Radiation Safety) and can grow into licensed RDAs or RDAEFs.",
          "Front desk coordinators do not need clinical certifications or a state dental license, and often advance into treatment coordinator, insurance/billing lead, or dental office manager roles.",
        ],
        bullets: [
          `Dental Assisting Program: 9 weeks, 210 hours, 64-hour internship, ${dentalAssistingProgram.price} (1 class day/week + 1 internship day).`,
          `Dental Front Desk Program: ${frontOfficeProgram.facts.duration}, ${frontOfficeProgram.facts.format}, 1-day externship, ${frontOfficeProgram.facts.tuition}.`,
        ],
      },
      {
        id: "can-you-cross-train",
        heading: "Why cross-trained team members are valued",
        paragraphs: [
          "Some assistants eventually learn front-office billing and treatment coordination, while some receptionists later add clinical training. Pick the side of the office where you feel most energized starting out, then build from there.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which is faster to start: dental assistant or dental front desk?",
        answer:
          "Both are fast-track entry points. Roseville Dental Academy's Dental Front Desk program runs 8 weeks (no state clinical certificates required), while the clinical Dental Assisting Program runs 9 weeks (210 hours including a 64-hour internship).",
      },
      {
        question: "Are the Dental Assisting and Dental Front Desk programs combined?",
        answer:
          "No. They are two separate programs with separate tuition and schedules — one focused on clinical chairside assisting and the other on front office administration.",
      },
      {
        question: "How do I decide which program is right for me?",
        answer:
          "If you want hands-on clinical work and a path to an RDA license, choose Dental Assisting. If you want an administrative, patient-communication role without clinical procedures, choose Dental Front Desk. Call admissions at 916-888-9821 to talk through both.",
      },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, FRONT_DESK_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-receptionist-california",
      "how-to-become-a-dental-assistant-in-california",
      "dental-front-desk-salary-sacramento",
    ],
  },
  {
    slug: "accelerated-dental-assisting-vs-community-college-sacramento",
    title: "9-Week Dental Assisting vs. Community College in Sacramento",
    h1: "9-Week Dental Assisting Program vs. Community College in Sacramento",
    description:
      "Compare accelerated 9-week dental assisting in Roseville ($2,500) against Sacramento community college and private career college paths.",
    category: "Career Guide",
    readMinutes: 6,
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    heroImage: {
      src: "/assets/live/drive/typodont-practice.jpg",
      alt: "Roseville Dental Academy students practicing hands-on skills on typodonts.",
    },
    intro:
      "Prospective dental assistants in the Sacramento and Roseville area generally choose between three paths: an accelerated private academy, a community college dental assisting program, or a multi-month private career college. Each fits a different schedule, budget, and licensing timeline.",
    keyTakeaways: [
      `Accelerated local academies like Roseville Dental Academy (${dentalAssistingProgram.price}, 9 weeks, 1 class day/week + 1 internship day) focus on getting beginners chairside-ready quickly while keeping a weekday job.`,
      "Community college programs typically run full-time over an academic year (often with prerequisite coursework and annual cohort start dates) and can lead to a Board-approved RDA certificate or Associate degree.",
      "Always compare total out-of-pocket costs, weekly schedule flexibility, clinical externship hours, and which Dental Board certifications are included vs. separate.",
    ],
    sections: [
      {
        id: "schedule-and-speed",
        heading: "Schedule and time to start working",
        paragraphs: [
          "The biggest difference is how quickly you can enter a dental office and whether you can keep working while you train.",
          "An accelerated 9-week program meeting one class day per week (Monday, Friday, or Saturday) plus one assigned internship day lets working adults and students 16+ finish initial training in a little over two months. Traditional community college programs generally follow a multi-semester daytime academic calendar starting once a year.",
        ],
      },
      {
        id: "cost-and-debt",
        heading: "Tuition and total cost considerations",
        paragraphs: [
          `At ${SITE_NAME}, tuition for the 9-week Dental Assisting Program is ${dentalAssistingProgram.price}, with standalone Board-approved certificate courses (BLS, IC189, X1036, CP148, PF186) listed separately on the registration form so you pay for what you take.`,
          "Community colleges charge per-unit tuition plus uniforms, instruments, books, and fees over two or more semesters, while larger private career colleges often cost significantly more. Ask any school you consider for a written itemized total.",
        ],
      },
      {
        id: "rda-path-difference",
        heading: "How each option connects to the California RDA license",
        paragraphs: [
          "A Dental Board-approved full RDA program (such as an accredited community college track) prepares graduates to apply directly for RDA licensure upon completion.",
          "Graduates of a short-term entry-level dental assisting program start working as unlicensed dental assistants sooner, earn income while gaining chairside experience, and can pursue the Dental Board's work-experience pathway (15 months / 1,280 qualifying hours plus required Board-approved courses) toward RDA licensure.",
        ],
        bullets: [
          "Choose an accelerated 9-week program if you want low upfront tuition, a 1-day-a-week class schedule, and fast entry into a dental office.",
          "Choose a community college program if you want an Associate degree, financial aid eligibility, and a full-time multi-semester academic structure.",
          "Either way, verify current California RDA pathways directly at dbc.ca.gov before deciding.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I become an RDA if I start at a 9-week dental assisting school?",
        answer:
          "Yes, via a qualifying Dental Board of California pathway such as the work-experience pathway (at least 15 months and 1,280 hours of qualifying work experience plus required Board-approved courses and the state exam). Completing the 9-week program itself does not grant an RDA license.",
      },
      {
        question: "Can I keep my job while attending Roseville Dental Academy?",
        answer:
          "Class meets one day a week (Monday, Friday, or Saturday — separate schedules, pick one) plus one assigned internship day over 9 weeks. Ask admissions how the internship day fits your work schedule.",
      },
      {
        question: "What should I compare before choosing a Sacramento-area dental assistant school?",
        answer:
          "Compare total itemized cost (including separate certification courses and supplies), weekly attendance hours, whether clinical practice happens inside a working dental office, internship length, and Dental Board provider codes for standalone courses.",
      },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, RADIATION_SAFETY_COURSE, INFECTION_CONTROL_COURSE],
    relatedSlugs: [
      "dental-assisting-school-cost-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
      "how-to-become-a-dental-assistant-in-california",
      "rda-vs-dental-assistant-california",
    ],
    sources: admissionsAndBoardSources,
  },
  {
    slug: "new-year-new-career-dental-career-2027",
    title: "New Year, New Career: Start a Dental Career in 2027 | Roseville Dental Academy",
    h1: "New Year, New Career: Starting a Dental Career in 2027",
    description:
      "Planning a new career for 2027? Compare dental front desk and dental assisting training in Roseville, with January class dates and how to get started.",
    category: "New Year, New Career",
    readMinutes: 4,
    datePublished: "2026-12-16",
    dateModified: "2026-12-16",
    heroImage: {
      src: "/assets/live/drive/class-group-scrubs.jpg",
      alt: "Roseville Dental Academy students in scrubs posing together as a class.",
    },
    intro:
      "A new year is a natural time to think about a new career. If you are curious about dentistry but do not know where to start, Roseville Dental Academy offers two beginner-friendly paths: the dental front office and chairside dental assisting.",
    keyTakeaways: [
      `The ${frontOfficeProgram.name} is an ${frontOfficeProgram.facts.duration.replace(" weeks", "-week")} program for people with little to no dental experience, and the next class starts ${frontOfficeProgram.facts.firstClassDay}.`,
      "The Dental Assisting Program is a separate 9-week, 210-hour program focused on chairside skills and clinical training.",
      "Both paths welcome beginners. Sending a request form does not enroll you, and admissions can help you choose the path that fits your goals.",
    ],
    sections: [
      {
        id: "front-office-january",
        heading: "Front office: start the year at the dental front desk",
        paragraphs: [
          `The ${frontOfficeProgram.name} runs ${frontOfficeProgram.facts.duration}. Format: ${frontOfficeProgram.facts.format}. Tuition is ${frontOfficeProgram.facts.tuition}.`,
          `Students learn ${frontOfficeProgram.topics.map((topic) => topic.title.toLowerCase()).join(", ")}. Every student completes ${frontOfficeProgram.facts.externship.toLowerCase()} and finishes with ${frontOfficeProgram.facts.completion.toLowerCase()}. Completing the course does not guarantee employment.`,
        ],
      },
      {
        id: "dental-assisting",
        heading: "Chairside: the 9-week Dental Assisting Program",
        paragraphs: [
          `${dentalAssistingProgram.blurb} It runs ${dentalAssistingProgram.duration}, and tuition is ${dentalAssistingProgram.price}.`,
          "If you are not sure which path fits, the guide comparing dental assisting and the dental front desk walks through the day-to-day differences.",
        ],
      },
      {
        id: "how-to-start",
        heading: "How to get started for 2027",
        paragraphs: [
          "Send the request form on the New year, new career page or call admissions. For the front desk program, the team invites you for a tour so you can sign up in person. Admissions confirms current class dates and availability.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I start a dental career in 2027 with no dental experience?",
        answer:
          "Yes. The front desk program is designed for people with little to no dental experience, and the Dental Assisting Program is a complete program with no experience needed.",
      },
      {
        question: "When does the front desk program start?",
        answer: `The next class starts ${frontOfficeProgram.facts.firstClassDay} and runs ${frontOfficeProgram.facts.duration}. Admissions confirms current availability.`,
      },
      {
        question: "How much does each program cost?",
        answer: `Front desk tuition is ${frontOfficeProgram.facts.tuition}. Dental Assisting Program tuition is ${dentalAssistingProgram.price}. Ask admissions for an itemized total, including any materials or fees, before registering.`,
      },
    ],
    relatedCourses: [
      FRONT_DESK_COURSE,
      DA_PROGRAM_COURSE,
      {
        href: "/new-year-new-career",
        label: "New Year, New Career",
        blurb: "Compare the front desk and dental assisting paths for 2027 and ask about January classes.",
      },
      {
        href: "/new-year-new-career/front-office",
        label: "New Year, New Career: Front Desk",
        blurb: "The front desk program's January start, length, format, and tuition, with a form to request details.",
      },
    ],
    relatedSlugs: [
      "how-to-become-a-dental-receptionist-california",
      "dental-assistant-vs-dental-front-desk",
      "how-to-become-a-dental-assistant-in-california",
    ],
  },
];

const articlesBySlug = new Map(resourceArticles.map((article) => [article.slug, article]));

// The New Year guide's start-date wording follows the live Front Office start,
// the same source as the campaign page badges, so it never repeats a full or
// elapsed January 9 date.
function withLiveNewYearStart(article: ResourceArticle): ResourceArticle {
  if (article.slug !== NEW_YEAR_GUIDE_SLUG) return article;
  const start = getNewYearStart("dental-front-desk-program");
  const sentence = frontOfficeNextStartSentence();
  const hardcoded = `the next class starts ${frontOfficeProgram.facts.firstClassDay}`;
  const live = start.hasDate
    ? `the next class starts ${start.label}`
    : sentence.charAt(0).toLowerCase() + sentence.slice(1);
  return {
    ...article,
    keyTakeaways: article.keyTakeaways.map((takeaway) => takeaway.replace(hardcoded, live)),
    faqs: article.faqs.map((faq) => ({
      ...faq,
      answer: faq.answer.replace(
        `The next class starts ${frontOfficeProgram.facts.firstClassDay} and runs`,
        `${sentence}. The program runs`,
      ),
    })),
  };
}

export function getResourceArticle(slug: string): ResourceArticle | undefined {
  const article = articlesBySlug.get(slug);
  return article ? withLiveNewYearStart(article) : undefined;
}

export function getResourceArticleSlugs(): string[] {
  return resourceArticles.map((article) => article.slug);
}

export function resourceArticlePath(slug: string): string {
  return `${RESOURCES_BASE_PATH}/${slug}`;
}

function buildResourceRoute(
  route: string,
  id: string,
  title: string,
  description: string,
): LiveRoute {
  return {
    aliases: [],
    assetRoot: "",
    contentBaselinePath: "",
    description,
    htmlPath: "",
    id,
    kind: "mirror",
    noindex: false,
    route,
    shellVariant: "public",
    sitemap: true,
    sourcePath: route,
    status: 200,
    title,
    visualBaselines: {},
    visualMasks: [],
    widgetSlots: [],
  };
}

export const resourceHubRoute: LiveRoute = buildResourceRoute(
  RESOURCES_BASE_PATH,
  "resources",
  RESOURCES_HUB_TITLE,
  RESOURCES_HUB_DESCRIPTION,
);

export function resourceRouteForArticle(article: ResourceArticle): LiveRoute {
  return buildResourceRoute(
    resourceArticlePath(article.slug),
    `resources-${article.slug}`,
    article.title,
    article.description,
  );
}

export function getResourceSitemapRoutes(): LiveRoute[] {
  return [resourceHubRoute, ...resourceArticles.map(resourceRouteForArticle)];
}
