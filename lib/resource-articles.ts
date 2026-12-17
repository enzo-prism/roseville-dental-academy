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
import { courseScheduleNote, getAvailableCourseDateList } from "@/lib/course-schedule";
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

const admissionsAndBoardSources = [
  { label: "Academy registration form with course prices (PDF)", href: dentalAssistingRegistrationFormHref },
  { label: "Dental Board of California RDA application pathways and required courses", href: "https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml" },
];

export const resourceArticles: ResourceArticle[] = [
  {
    slug: "how-to-become-a-dental-assistant-in-california",
    title:
      "How to Become a Dental Assistant in California (2027 Guide)",
    h1: "How to Become a Dental Assistant in California",
    description:
      "Step-by-step California dental assistant guide: unlicensed DA duties, required courses, RDA path, and how to start in Roseville & Sacramento.",
    category: "Career Guide",
    readMinutes: 8,
    datePublished: "2026-07-12",
    dateModified: "2026-12-07",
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
      "accelerated-dental-assisting-vs-community-college-sacramento",
    ],
  },
  {
    slug: "dental-assisting-school-cost-california",
    title: `Dental Assisting School Cost in California (${dentalAssistingProgram.price})`,
    h1: "How Much Does Dental Assisting School Cost in California?",
    description:
      `Compare California dental assisting tuition with Roseville's ${dentalAssistingProgram.price} 9-week program, individual course prices, and what to ask admissions.`,
    category: "Cost & Tuition",
    readMinutes: 6,
    datePublished: "2026-07-12",
    dateModified: "2026-12-07",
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
      "accelerated-dental-assisting-vs-community-college-sacramento",
    ],
  },
  {
    slug: "how-long-does-it-take-to-become-a-dental-assistant",
    title: "How Long Is Dental Assistant School in California? (9 Weeks)",
    h1: "How Long Does It Take to Become a Dental Assistant?",
    description:
      "Compare Roseville's 9-week, 210-hour dental assisting program with California RDA work-experience and licensing timelines.",
    category: "Career Guide",
    readMinutes: 5,
    datePublished: "2026-07-12",
    dateModified: "2026-12-07",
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
    title: "Dental Assistant Salary in Sacramento & Roseville (2027)",
    h1: "Dental Assistant Salary in the Sacramento Area",
    description:
      "What dental assistants earn around Sacramento & Roseville, how X-ray and RDA credentials raise pay, and local dental office demand.",
    category: "Local Guide",
    readMinutes: 5,
    datePublished: "2026-07-12",
    dateModified: "2026-12-07",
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
