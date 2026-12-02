import { certificationCourses, daLectureAnswer, daTuitionAnswer, dentalAssistingProgram } from "@/lib/academy-catalog";
import { dentalAssistingRegistrationFormHref } from "@/lib/site-data";
import { frontOfficeProgram } from "@/lib/front-office-program";
import {
  CERTIFICATE_EXPIRATION_FAQ_QUESTION,
  getCertificateExpirationAnswer,
} from "@/lib/certificate-expiration";
import { courseScheduleNote, getAvailableCourseDateList } from "@/lib/course-schedule";
import {
  INFECTION_CONTROL_EMPLOYER_FAQ_ANSWER,
  INFECTION_CONTROL_EMPLOYER_FAQ_QUESTION,
  INFECTION_CONTROL_REQUIREMENT_INTRO,
  INFECTION_CONTROL_REQUIREMENT_ITEMS,
  INFECTION_CONTROL_REQUIREMENT_OFFICE_NOTE,
} from "@/lib/infection-control-requirement";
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
  sourceCheckBy?: string;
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

const admissionsAndBoardSources = [
  { label: "Academy registration form with course prices (PDF)", href: dentalAssistingRegistrationFormHref },
  { label: "Dental Board of California RDA application pathways and required courses", href: "https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml" },
];

export const resourceArticles: ResourceArticle[] = [
  {
    slug: "how-to-become-a-dental-assistant-in-california",
    title:
      "How to Become a Dental Assistant in California (2026 Step-by-Step Guide)",
    h1: "How to Become a Dental Assistant in California",
    description:
      "A step-by-step guide to becoming a dental assistant in California: what an unlicensed dental assistant can do, the training and certificates you need, and how to start in the Sacramento area.",
    category: "Career Guide",
    readMinutes: 8,
    datePublished: "2026-07-12",
    dateModified: "2026-12-01",
    sourceCheckBy: "Codex",
    sources: admissionsAndBoardSources,
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/programs/dental-assisting-chairside.jpg",
      alt: "Instructor guiding a student through chairside dental assisting practice in Roseville, California.",
    },
    intro:
      "California is one of the few states that regulates dental assisting in detail, so knowing the difference between an unlicensed dental assistant, a Registered Dental Assistant (RDA), and the certificates each role needs saves you time and money. This guide walks through how most people start a dental assisting career in California and where hands-on training fits in.",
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
        heading: "The typical step-by-step path",
        paragraphs: [
          "There is no single mandated route, but most successful new assistants follow a similar sequence.",
        ],
        bullets: [
          "Complete a hands-on dental assisting training program to learn chairside skills, terminology, and workflow.",
          "Confirm and complete the Infection Control training and Dental Practice Act course required for your role. The academy offers a Board-approved 8-hour Infection Control option.",
          "Add BLS/CPR certification, which nearly every dental office requires.",
          "Get x-ray certified through a Radiation Safety course so you can take chairside images.",
          "Apply for entry-level dental assistant roles and build qualifying chairside experience.",
          "When you are eligible, complete RDA-track courses (such as Coronal Polish and Sealants) and apply for RDA licensure.",
        ],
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
          "An RDA license is separate from the entry-level unlicensed dental assistant role. Before clinical duties, confirm current Infection Control and Dental Practice Act training requirements for the role. The academy offers a Board-approved eight-hour Infection Control option; a license or permit application can have additional requirements.",
      },
      {
        question: "How do I start as a dental assistant with no experience?",
        answer:
          "Most people with no experience begin with a short, hands-on dental assisting training program that teaches chairside skills, then apply for entry-level roles. Roseville Dental Academy's 9-week program includes a 64-hour internship plus resume and job assistance to help you get hired.",
      },
      {
        question: "Is dental assisting a good career in California?",
        answer:
          "Dental assisting is a stable, in-demand entry point into healthcare. Dental assistant employment is projected to grow, and California's large number of dental offices creates steady local demand. It also offers a clear path to higher pay through RDA licensure.",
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
      "how-long-does-it-take-to-become-a-dental-assistant",
      "dental-assisting-school-cost-california",
      "rda-vs-dental-assistant-california",
    ],
  },
  {
    slug: "dental-assisting-school-cost-california",
    title: `Dental Assisting School Cost in California | Roseville’s ${dentalAssistingProgram.price} Program`,
    h1: "How Much Does Dental Assisting School Cost in California?",
    description:
      `Compare California dental assisting tuition with Roseville’s ${dentalAssistingProgram.price} program. See what the training covers, individual course prices and which fees to ask about.`,
    category: "Cost & Tuition",
    readMinutes: 6,
    datePublished: "2026-07-12",
    dateModified: "2026-12-01",
    sourceCheckBy: "Codex",
    sources: admissionsAndBoardSources,
    heroImage: {
      src: "/assets/live/drive/typodont-practice.jpg",
      alt: "Dental assisting student practicing on a typodont during hands-on training.",
    },
    intro:
      `California schools set their own prices. At Roseville Dental Academy, ${dentalAssistingProgram.price} covers the nine-week program with chairside training and a 64-hour internship. The registration form lists certificate courses separately. Ask admissions about your selections, materials and fees for a complete total.`,
    keyTakeaways: [
      "The nine-week program totals 210 hours. The 64-hour internship is part of that total.",
      "A standalone course price is what you pay to take that course individually. Confirm your selections with admissions before adding up costs.",
      "When comparing schools, ask for a written breakdown of tuition, supplies, certificate courses and registration fees.",
    ],
    sections: [
      {
        id: "cost-ranges",
        heading: "Roseville tuition and individual course prices",
        paragraphs: ["Use these prices to compare the program with a single course. Your total depends on what you register for."],
        bullets: [
          `9-week Dental Assisting Program: ${dentalAssistingProgram.price}`,
          ...certificationCourses.map((course) => `${course.name}: ${course.price}`),
        ],
      },
      {
        id: "whats-included",
        heading: "What does the nine-week program cover?",
        paragraphs: [daTuitionAnswer, "Students also get help preparing a resume and applying for dental office jobs."],
      },
      {
        id: "hidden-costs",
        heading: "What should I ask before paying?",
        paragraphs: ["Ask admissions for the total for your selected class and get the answers in writing."],
        bullets: [
          "Which certificates, if any, are included in my registration?",
          "Will I need to pay separately for scrubs, instruments or lab materials?",
          "What payment arrangements are available for this class?",
          "If I later apply for an RDA license, which application and examination fees will I pay to the Board?",
        ],
      },
    ],
    faqs: [
      { question: "How much does dental assisting school cost in California?", answer: `Each school sets its tuition. Roseville Dental Academy charges ${dentalAssistingProgram.price} for its nine-week entry-level program.` },
      { question: "Does Roseville tuition include X-ray, Infection Control and CPR certificates?", answer: daTuitionAnswer },
      { question: "Can I pay in installments?", answer: "Ask admissions which payment arrangements are available for your course and start date before you register." },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, INFECTION_CONTROL_COURSE, BLS_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
      "dental-assistant-salary-sacramento",
    ],
  },
  {
    slug: "how-long-does-it-take-to-become-a-dental-assistant",
    title: "How Long Is Dental Assistant Training? Roseville’s 9 Weeks and California RDA Timelines",
    h1: "How Long Does It Take to Become a Dental Assistant?",
    description:
      "Roseville’s entry-level dental assisting program takes 9 weeks and 210 hours, including a 64-hour internship. Compare that schedule with California RDA licensing pathways.",
    category: "Career Guide",
    readMinutes: 5,
    datePublished: "2026-07-12",
    dateModified: "2026-12-01",
    sourceCheckBy: "Codex",
    sources: admissionsAndBoardSources,
    heroImage: {
      src: "/assets/live/drive/chairside-coaching-closeup.jpg",
      alt: "Student practicing chairside dental assisting skills with instructor support.",
    },
    intro:
      "At Roseville Dental Academy, entry-level dental assisting training takes 9 weeks. The 210 hours include a 64-hour internship. Students attend one scheduled class day and one assigned internship day each week. A California Registered Dental Assistant (RDA) license follows a separate application and examination process. Its timeline depends on your pathway.",
    keyTakeaways: [
      "You can complete an accelerated dental assisting program and be ready to apply for entry-level jobs in as little as 9 weeks.",
      "For the California RDA work-experience pathway, the Board requires at least 15 months and 1,280 hours of qualifying work. Other pathways have different requirements.",
      "Adding certificates like Radiation Safety, Coronal Polish, and Sealants can be done alongside work as you progress toward RDA eligibility.",
    ],
    sections: [
      {
        id: "entry-level-timeline",
        heading: "Entry-level dental assistant: a few weeks",
        paragraphs: [
          "Roseville students choose one class schedule (Monday, Friday or Saturday) and complete one assigned internship day each week. Admissions can confirm how lectures are delivered for your class.",
          "After completing an accelerated program and the required Infection Control and Dental Practice Act courses, you can begin applying for unlicensed dental assistant roles right away.",
        ],
      },
      {
        id: "rda-timeline",
        heading: "How long does California RDA licensure take?",
        paragraphs: [
          "The RDA license is a longer commitment. The Board’s work-experience pathway requires at least 15 months and 1,280 hours of qualifying work. Other pathways have different requirements. Check the Board’s pathway list before you plan a licensing date.",
          "During that time you complete the required course certificates, submit an application to the Dental Board of California, and pass the RDA Combined Written and Law and Ethics Examination.",
        ],
      },
      {
        id: "what-affects-timeline",
        heading: "What can speed up or slow down your timeline",
        paragraphs: [
          "Your personal timeline depends on a few factors within your control.",
        ],
        bullets: [
          "How quickly you complete initial training and the required certificates.",
          "How soon you get hired and start logging qualifying work hours.",
          "Whether you complete RDA-track courses (Coronal Polish, Sealants, Radiation Safety) along the way.",
          "Application processing and exam scheduling with the Dental Board.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long does it take to become a dental assistant in California?",
        answer:
          "You can be ready for entry-level dental assistant roles in as little as 9 weeks through an accelerated program like Roseville Dental Academy's 210-hour Dental Assisting Program, plus the required Infection Control and Dental Practice Act courses.",
      },
      {
        question: "How long does it take to become an RDA in California?",
        answer:
          "Becoming a Registered Dental Assistant takes longer than entry-level assisting. The Board’s work-experience pathway requires at least 15 months and 1,280 hours of qualifying work experience, plus the applicable courses and examination. Verify current requirements with the Dental Board of California.",
      },
      {
        question: "Can you become a dental assistant fast?",
        answer:
          "Yes. Accelerated programs are designed to get you job-ready quickly. A 9-week program plus the required certificates can prepare you to apply for entry-level dental assistant positions in a couple of months.",
      },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, RADIATION_SAFETY_COURSE, CORONAL_POLISH_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "rda-vs-dental-assistant-california",
      "dental-assisting-school-cost-california",
    ],
  },
  {
    slug: "rda-vs-dental-assistant-california",
    title: "RDA vs. Dental Assistant in California: What's the Difference?",
    h1: "RDA vs. Dental Assistant: What's the Difference in California?",
    description:
      "Understand the difference between an unlicensed dental assistant, a Registered Dental Assistant (RDA), and an RDAEF in California — duties, requirements, pay, and how to move up.",
    category: "Career Guide",
    readMinutes: 6,
    datePublished: "2026-07-12",
    dateModified: "2026-11-03",
    showCertificateExpiration: true,
    heroImage: {
      src: "/assets/live/courses/bls-hands-on.jpg",
      alt: "Dental assisting students practicing clinical skills during certification training.",
    },
    intro:
      "California uses specific titles for dental assisting roles, and they are not interchangeable. Knowing the difference between a dental assistant (DA), a Registered Dental Assistant (RDA), and a Registered Dental Assistant in Extended Functions (RDAEF) helps you plan your career and understand which courses you actually need.",
    keyTakeaways: [
      "A dental assistant (unlicensed) is the entry point and does not require a state license to begin working.",
      "A Registered Dental Assistant (RDA) is licensed by the Dental Board of California, can perform additional allowable duties, and generally earns more.",
      "An RDAEF is an advanced credential that permits extended clinical functions and requires additional education and examination.",
    ],
    sections: [
      {
        id: "dental-assistant",
        heading: "Dental Assistant (DA) — the entry point",
        paragraphs: [
          "An unlicensed dental assistant performs allowable basic supportive duties without an RDA license. Confirm the current training and supervision requirements before clinical work, including applicable Infection Control and Dental Practice Act training. The academy offers a Board-approved eight-hour Infection Control option.",
          "This is where nearly everyone begins, and the qualifying experience you gain here counts toward RDA eligibility.",
        ],
      },
      {
        id: "rda",
        heading: "Registered Dental Assistant (RDA) — the licensed step up",
        paragraphs: [
          "The RDA is a state license from the Dental Board of California. It expands the duties you are legally allowed to perform and typically increases your pay and job options.",
          "To qualify, you generally need qualifying work experience or a board-approved RDA program, specific course certificates, and you must pass the RDA Combined Written and Law and Ethics Examination.",
        ],
        bullets: [
          "Required certificate courses commonly include Coronal Polish and Pit & Fissure Sealants.",
          "Radiation Safety (x-ray) certification is expected for chairside imaging.",
          "Qualifying work experience is documented and submitted with your application.",
        ],
      },
      {
        id: "rdaef",
        heading: "RDA in Extended Functions (RDAEF) — advanced practice",
        paragraphs: [
          "The RDAEF credential authorizes additional, more advanced clinical functions under California rules. It builds on RDA licensure and requires further approved education and examination. Most assistants pursue it later in their careers once they are established as an RDA.",
        ],
      },
      {
        id: "how-to-move-up",
        heading: "How to move from DA to RDA",
        paragraphs: [
          "The practical path is to start as a dental assistant, get hired, and build qualifying experience while completing the required RDA-track courses. Our DA to RDA career roadmap lays out each step, from training through the exam.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the difference between a DA and an RDA in California?",
        answer:
          "A dental assistant (DA) is an unlicensed, entry-level role you can start without a state license. A Registered Dental Assistant (RDA) is licensed by the Dental Board of California, can perform additional allowable duties, and usually earns more. Becoming an RDA requires qualifying experience, specific course certificates, and passing a state exam.",
      },
      {
        question: "Is an RDA higher than a dental assistant?",
        answer:
          "Yes. An RDA is a licensed credential above the unlicensed dental assistant role, with a broader scope of allowable duties and typically higher pay.",
      },
      {
        question: "What courses do you need to become an RDA in California?",
        answer:
          "RDA applicants commonly need certificates such as Coronal Polish and Pit & Fissure Sealants, along with Radiation Safety, Infection Control, and the Dental Practice Act. Requirements can change, so verify the current list with the Dental Board of California.",
      },
      {
        question: "What is an RDAEF?",
        answer:
          "An RDAEF is a Registered Dental Assistant in Extended Functions — an advanced California credential that authorizes additional clinical functions and requires further education and examination beyond the RDA license.",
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
      "course-certificates-vs-rda-license-renewal-california",
      "how-to-become-a-dental-assistant-in-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
      "dental-assistant-salary-sacramento",
    ],
  },
  {
    slug: "dental-assistant-salary-sacramento",
    title: "Dental Assistant Salary in the Sacramento Area (2026 Guide)",
    h1: "Dental Assistant Salary in the Sacramento Area",
    description:
      "What dental assistants earn in the Sacramento and Roseville area, how pay grows with RDA licensure and certifications, and how to increase your earning potential.",
    category: "Local Guide",
    readMinutes: 5,
    datePublished: "2026-07-12",
    dateModified: "2026-07-12",
    heroImage: {
      src: "/assets/live/photos/img-5918-2.jpg",
      alt: "Roseville Dental Academy graduates holding certificates outside the academy.",
    },
    intro:
      "Pay is one of the first things people ask about when considering a dental assisting career near Sacramento. Actual wages depend on your role, certifications, experience, and the specific office, but there are clear patterns — and clear ways to increase what you earn.",
    keyTakeaways: [
      "Entry-level dental assistant starting pay commonly falls around $18–$22 per hour, varying by employer and experience.",
      "Becoming a Registered Dental Assistant (RDA) and adding certifications such as x-ray, coronal polish, and sealants generally raises earning potential.",
      "The greater Sacramento region — including Roseville, Rocklin, Folsom, Citrus Heights, and Elk Grove — has steady demand from a large number of dental offices.",
    ],
    sections: [
      {
        id: "starting-pay",
        heading: "What entry-level dental assistants earn",
        paragraphs: [
          "Starting pay for new dental assistants commonly falls in the range of $18 to $22 per hour, depending on the employer, your certifications, and your experience. Offices that need x-ray-certified assistants or assistants with additional credentials often pay toward the higher end.",
          "These figures are general guidance, not a guarantee — always confirm pay with individual employers.",
        ],
      },
      {
        id: "raise-your-pay",
        heading: "How to increase your earning potential",
        paragraphs: [
          "The most reliable way to earn more is to expand what you are qualified to do. Each credential you add makes you more valuable to an office.",
        ],
        bullets: [
          "Get x-ray certified through a Radiation Safety course so you can take chairside images.",
          "Complete Coronal Polish and Pit & Fissure Sealants certification on the RDA pathway.",
          "Earn your Registered Dental Assistant (RDA) license for a broader scope of duties.",
          "Build experience and reliability, which offices reward with raises and better roles.",
        ],
      },
      {
        id: "local-demand",
        heading: "Dental assistant demand around Sacramento",
        paragraphs: [
          "The Roseville and greater Sacramento area is home to a large concentration of dental practices across communities like Rocklin, Lincoln, Folsom, Citrus Heights, Elk Grove, and Sacramento proper. That density creates consistent local demand for trained, certified dental assistants.",
          `${SITE_NAME} is located in Roseville and trains students from across the region, with resume and job assistance to help graduates connect with nearby offices.`,
        ],
      },
    ],
    faqs: [
      {
        question: "How much do dental assistants make in the Sacramento area?",
        answer:
          "Entry-level dental assistant pay commonly starts around $18–$22 per hour and rises with certifications, RDA licensure, and experience. Exact pay varies by employer, so confirm with individual offices.",
      },
      {
        question: "Do RDAs make more than dental assistants?",
        answer:
          "Generally, yes. A Registered Dental Assistant (RDA) license expands your allowable duties and typically increases earning potential compared with an unlicensed dental assistant.",
      },
      {
        question: "Is there demand for dental assistants near Roseville and Sacramento?",
        answer:
          "Yes. The greater Sacramento region has a high concentration of dental offices across Roseville, Rocklin, Folsom, Citrus Heights, Elk Grove, and surrounding communities, creating steady demand for trained dental assistants.",
      },
    ],
    relatedCourses: [DA_PROGRAM_COURSE, RADIATION_SAFETY_COURSE, CORONAL_POLISH_COURSE],
    relatedSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "rda-vs-dental-assistant-california",
      "dental-assisting-school-cost-california",
    ],
  },
  {
    slug: "california-8-hour-infection-control-requirement",
    title: "California Infection Control Training Options for Dental Assistants (2026 Office Guide)",
    h1: "California Infection Control Training Options for Dental Assistants",
    description:
      "Review role-specific Infection Control training requirements, employee records, and the academy's Board-approved 8-hour IC189 course option. Verify current rules with the Dental Board.",
    category: "Compliance Guide",
    readMinutes: 4,
    datePublished: "2026-09-23",
    dateModified: "2026-10-29",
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
      "how-to-become-a-dental-assistant-in-california",
      "rda-vs-dental-assistant-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
    ],
  },
  {
    slug: "course-certificates-vs-rda-license-renewal-california",
    title: "Course Certificates vs. RDA License Renewal in California",
    h1: "Course Certificates vs. RDA License Renewal in California",
    description:
      "Understand course completion certificates, California RDA application timing, and continuing education for license renewal before choosing a class.",
    category: "Licensing Guide",
    readMinutes: 4,
    datePublished: "2026-10-29",
    dateModified: "2026-10-29",
    heroImage: {
      src: "/assets/live/programs/dental-assisting-chairside.jpg",
      alt: "Dental assisting instruction at Roseville Dental Academy.",
    },
    intro:
      "Before booking a class, identify your goal: completing training, applying for a license, or renewing a license you already hold. Similar course names can serve different purposes.",
    keyTakeaways: [
      "A course completion certificate records training. It does not issue or renew an RDA license.",
      "Application certificate age limits and license renewal requirements are separate rules.",
      "Confirm the course purpose, provider approval, and CE units before paying.",
    ],
    sections: [
      {
        id: "three-different-steps",
        heading: "Three different steps",
        paragraphs: [
          "A completion certificate is evidence of finishing a course. RDA licensure is a separate Dental Board process requiring an eligible pathway, documentation, an application, and an examination. Finishing a school program alone does not grant a license.",
          "Renewal applies when you already hold a license or permit. Keep your training records and renewal records organized separately so you can find the right evidence when needed.",
        ],
      },
      {
        id: "application-certificate-timing",
        heading: "Applying for a license: check your course dates",
        paragraphs: [
          "The Board’s July 2025 notice sets certificate age limits for RDA license, Orthodontic Assistant permit, and Dental Sedation Assistant permit applications. Count back from your application date:",
        ],
        bullets: [
          "Dental Practice Act and Infection Control: completed within 2 years.",
          "Coronal Polishing, Pit and Fissure Sealants, and Ultrasonic Scaling: within 5 years.",
          "Radiation Safety: within 10 years.",
          "The notice says these application age limits do not apply to unlicensed dental assistants.",
        ],
      },
      {
        id: "renewing-an-existing-license",
        heading: "Renewing a license: check your CE requirements",
        paragraphs: [
          "For RDA, RDAEF, Orthodontic Assistant, and Dental Sedation Assistant renewal, the Board lists 25 continuing education units during the most recent two-year renewal period. The first renewal is exempt from CE requirements.",
          "Mandatory coursework includes two units of Infection Control, two units of California Dental Practice Act, and qualifying Basic Life Support. BLS must include in-person skills practice and testing; an online-only course is not accepted. Check the Board’s full rules and approved provider lists before enrolling.",
        ],
      },
      {
        id: "choose-the-right-class",
        heading: "Before you choose a class",
        paragraphs: [
          "The academy’s 8-hour Infection Control course (IC189) and a two-unit Infection Control renewal course serve different purposes. Do not assume the 8-hour class automatically meets your renewal CE requirement. Ask admissions to confirm the specific course’s purpose, approval, and CE eligibility.",
        ],
        bullets: [
          "Write down whether you need job training, an application certificate, or renewal CE.",
          "Find your intended application date or current license expiration date.",
          "Gather your existing certificates and their completion dates.",
          "Match the exact course and provider approval to your goal before registering.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does a course certificate make me a licensed RDA?",
        answer:
          "No. A certificate documents training; the Dental Board handles license applications and licensure. Review the Board’s application checklist for your pathway.",
      },
      {
        question: "Do the application age limits mean every certificate expires for work?",
        answer:
          "No. The cited notice concerns license and permit applications and expressly excludes unlicensed dental assistants from those age limits. Check the rules for your actual duties and goal.",
      },
      {
        question: "Can I assume the academy’s 8-hour Infection Control class counts as renewal CE?",
        answer:
          "No. Confirm the specific offering’s CE eligibility and provider approval before booking it for renewal.",
      },
    ],
    relatedCourses: [
      {
        href: "/infection-control",
        label: "8-Hour Infection Control (IC189)",
        blurb: "Read the course details and confirm whether this offering fits your training or application goal.",
      },
      BLS_COURSE,
    ],
    relatedSlugs: [
      "rda-vs-dental-assistant-california",
      "how-to-become-a-dental-assistant-in-california",
    ],
    sources: [
      {
        label: "Dental Board: RDA application requirements",
        href: "https://dbc.ca.gov/applicants/become_licensed_rda.shtml",
      },
      {
        label: "Dental Board: July 2025 application certificate notice (PDF)",
        href: "https://www.dbc.ca.gov/formspubs/20250701_rda.pdf",
      },
      {
        label: "Dental Board: continuing education for license and permit renewal",
        href: "https://dbc.ca.gov/licensees/assistant_continuing_education.shtml",
      },
    ],
  },
];

const articlesBySlug = new Map(resourceArticles.map((article) => [article.slug, article]));

export function getResourceArticle(slug: string): ResourceArticle | undefined {
  return articlesBySlug.get(slug);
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
