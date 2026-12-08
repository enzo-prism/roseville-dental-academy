import {
  CANCELLATION_POLICY_SUMMARY,
  CLINICAL_OUTSIDE_SITE_REQUIREMENT,
} from "@/lib/academy-policies";
import { daLectureAnswer, daTuitionAnswer } from "@/lib/academy-catalog";
import {
  CERTIFICATE_EXPIRATION_FAQ_QUESTION,
  getCertificateExpirationAnswer,
} from "@/lib/certificate-expiration";
import {
  INFECTION_CONTROL_EMPLOYER_FAQ_ANSWER,
  INFECTION_CONTROL_EMPLOYER_FAQ_QUESTION,
} from "@/lib/infection-control-requirement";
import type { LiveCourseId } from "@/lib/live-course-content";
import { siteContact } from "@/lib/site-data";

export type CourseFaqItem = {
  question: string;
  answer: string;
};

export type CourseCrossLink = {
  href: string;
  label: string;
  note: string;
};

export type CourseSeoConfig = {
  faqs: CourseFaqItem[];
  relatedCourses: CourseCrossLink[];
  relatedGuides: CourseCrossLink[];
};

const PHONE = siteContact.phone;

export const courseSeoById: Record<LiveCourseId, CourseSeoConfig> = {
  "dental-assisting-program": {
    faqs: [
      {
        question: "Do I need dental experience or prerequisites to enroll?",
        answer:
          "No. The 9-week Dental Assisting Program is designed for entry-level students with no prior dental experience. Students must be 16 or older.",
      },
      {
        question: "What does the $2,500 tuition cover?",
        answer: `${daTuitionAnswer} ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "How many days per week do I attend class?",
        answer:
          `The 9-week, 210-hour program meets 1 class day per week (Monday, Friday, or Saturday — separate schedules, pick one) plus 1 assigned internship day as part of the 64-hour internship. ${daLectureAnswer}`,
      },
      {
        question: "Does the academy help graduates find dental assisting jobs?",
        answer:
          "Yes. The team helps with your resume and job applications, and graduates gain access to the academy's private student and alumni job board where local dental offices post openings.",
      },
      {
        question: "Does completing the program make me a Registered Dental Assistant (RDA)?",
        answer:
          "No. Completing the program prepares you for an entry-level dental assistant position. California RDA licensure requires a separate Dental Board of California pathway, required course certificates, and state examination.",
      },
    ],
    relatedCourses: [
      {
        href: "/rda-certification-courses",
        label: "RDA Certification Courses",
        note: "See all five individual certification courses in recommended order.",
      },
      {
        href: "/bls-cpr-1",
        label: "BLS / CPR Certification ($85)",
        note: "3-hour healthcare provider BLS/CPR training required by most dental offices.",
      },
      {
        href: "/infection-control",
        label: "8-Hour Infection Control (IC189)",
        note: "Board-approved 8-hour Infection Control course option ($395).",
      },
      {
        href: "/radiation-safety",
        label: "Dental X-Ray / Radiation Safety (X1036)",
        note: "32-hour Board-approved dental x-ray course ($695).",
      },
      {
        href: "/dental-front-desk-program",
        label: "Dental Front Desk Program",
        note: "8-week administrative and receptionist program ($2,495) — separate from clinical DA.",
      },
    ],
    relatedGuides: [
      {
        href: "/resources/how-to-become-a-dental-assistant-in-california",
        label: "How to Become a Dental Assistant in California",
        note: "Step-by-step guide to starting as a dental assistant and advancing toward RDA.",
      },
      {
        href: "/resources/dental-assisting-school-cost-california",
        label: "Dental Assisting School Cost in California",
        note: "How tuition works and which fees to confirm with admissions.",
      },
      {
        href: "/resources/accelerated-dental-assisting-vs-community-college-sacramento",
        label: "9-Week Dental Assisting vs. Community College in Sacramento",
        note: "Compare schedule, cost, and timelines across Sacramento-area options.",
      },
      {
        href: "/dental-assisting-school",
        label: "Drive Times from Sacramento, Rocklin, Folsom & Nearby Cities",
        note: "See measured commute times to our Roseville campus.",
      },
    ],
  },
  "bls-cpr-1": {
    faqs: [
      {
        question: "Does this BLS/CPR class meet California Dental Board requirements?",
        answer:
          "Yes. This 3-hour instructor-led course includes classroom instruction, live in-person skills practice, skills testing, and a written exam for healthcare providers. A blended HeartCode BLS option with in-person skills evaluation is also noted by the academy.",
      },
      {
        question: "How much does BLS/CPR certification cost in Roseville?",
        answer: `Tuition is $85 for the 3-hour initial or renewal course. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "How often do dental assistants need to renew BLS/CPR?",
        answer:
          "BLS certification for healthcare providers must be renewed every 2 years.",
      },
      {
        question: "Which courses require BLS/CPR as a prerequisite?",
        answer:
          "Current BLS certification through AHA or ARC is required before taking our 8-Hour Infection Control (IC189), Radiation Safety (X1036), Coronal Polish (CP148), and Pit & Fissure Sealants (PF186) courses.",
      },
    ],
    relatedCourses: [
      {
        href: "/infection-control",
        label: "Next step: 8-Hour Infection Control (IC189)",
        note: "Board-approved 8-hour course option ($395) — requires BLS and Dental Practice Act.",
      },
      {
        href: "/radiation-safety",
        label: "Radiation Safety / Dental X-Ray (X1036)",
        note: "32-hour Board-approved radiography course ($695).",
      },
      {
        href: "/rda-certification-courses",
        label: "Full RDA Certification Course Order",
        note: "Compare prerequisites, durations, and prices across all five courses.",
      },
      {
        href: "/for-dental-offices",
        label: "Training for Dental Office Teams",
        note: "Register new hires or staff members for certification courses.",
      },
    ],
    relatedGuides: [
      {
        href: "/resources/bls-cpr-requirements-california-dental-assistants",
        label: "BLS / CPR Requirements for California Dental Assistants",
        note: "AHA vs. Red Cross rules, in-person skills testing, and 2-year renewal.",
      },
      {
        href: "/resources/course-certificates-vs-rda-license-renewal-california",
        label: "Course Certificates vs. RDA License Renewal",
        note: "How BLS fits into initial licensure vs. 2-year RDA renewal.",
      },
      {
        href: "/journey",
        label: "DA to RDA Career Journey",
        note: "Interactive roadmap from entry-level dental assisting to RDA licensure.",
      },
    ],
  },
  "infection-control": {
    faqs: [
      {
        question: INFECTION_CONTROL_EMPLOYER_FAQ_QUESTION,
        answer: INFECTION_CONTROL_EMPLOYER_FAQ_ANSWER,
      },
      {
        question: "What prerequisites are required for the 8-hour Infection Control course?",
        answer:
          "Students need current BLS certification through the American Heart Association (AHA) or American Red Cross (ARC), plus a 2-hour California Dental Practice Act certification before attending.",
      },
      {
        question: "How much does the IC189 Infection Control course cost and how long is it?",
        answer:
          `The Board-approved 8-hour Infection Control course (provider IC189) is $395 and includes didactic, laboratory, and clinical instruction with precourse work, competencies, and a written exam. Payment is due in full at the time of registration. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [
      {
        href: "/bls-cpr-1",
        label: "Prerequisite: BLS / CPR Certification ($85)",
        note: "3-hour healthcare provider BLS/CPR course required before IC189.",
      },
      {
        href: "/radiation-safety",
        label: "Next step: Radiation Safety / Dental X-Ray (X1036)",
        note: "32-hour Board-approved x-ray certification ($695) — requires Infection Control.",
      },
      {
        href: "/coronal-polish",
        label: "Coronal Polish Certification (CP148)",
        note: "12-hour Board-approved course ($500) on the RDA pathway.",
      },
      {
        href: "/for-dental-offices",
        label: "Courses for Dental Offices",
        note: "Register a new hire or dental team with admissions.",
      },
    ],
    relatedGuides: [
      {
        href: "/resources/california-8-hour-infection-control-requirement",
        label: "California Infection Control Training Options",
        note: "Role-specific rules, office documentation, and IC189 overview.",
      },
      {
        href: "/resources/california-dental-practice-act-course",
        label: "2-Hour California Dental Practice Act Course Guide",
        note: "Understand the Dental Practice Act prerequisite before Infection Control.",
      },
      {
        href: "/resources/course-certificates-vs-rda-license-renewal-california",
        label: "Course Certificates vs. RDA License Renewal",
        note: "2-year RDA application window vs. ongoing renewal CE rules.",
      },
    ],
  },
  "radiation-safety": {
    faqs: [
      {
        question: "What prerequisites do I need before taking Dental Radiation Safety (X1036)?",
        answer:
          "Students need current BLS certification from the American Heart Association or American Red Cross, current 8-hour Infection Control certification, and Dental Practice Act certification. The academy requires that students taking this course are not pregnant.",
      },
      {
        question: "How long is the dental X-ray certification course and what does it cost?",
        answer:
          `Roseville Dental Academy's California Dental Board-approved Radiation Safety course (provider X1036) is 32 hours and costs $695. It covers didactic instruction, laboratory manikin practice, and clinical radiography. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "Where do I complete the clinical patient portion?",
        answer:
          `Students provide their own qualified patients and train under a licensed dentist at the academy's designated clinical site. ${CLINICAL_OUTSIDE_SITE_REQUIREMENT}`,
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [
      {
        href: "/bls-cpr-1",
        label: "Prerequisite: BLS / CPR Certification ($85)",
        note: "Required AHA or ARC healthcare provider BLS before attending.",
      },
      {
        href: "/infection-control",
        label: "Prerequisite: 8-Hour Infection Control (IC189)",
        note: "Board-approved 8-hour Infection Control course ($395).",
      },
      {
        href: "/coronal-polish",
        label: "Next step: Coronal Polish Certification (CP148)",
        note: "12-hour Board-approved course ($500) on the RDA pathway.",
      },
      {
        href: "/sealants",
        label: "Pit & Fissure Sealants (PF186)",
        note: "16-hour Board-approved course ($550) for eligible assistants and RDAs.",
      },
    ],
    relatedGuides: [
      {
        href: "/resources/how-to-get-dental-xray-certified-california",
        label: "How to Get Dental X-Ray Certified in California",
        note: "32-hour X1036 breakdown, prerequisites, and clinical patient planning.",
      },
      {
        href: "/resources/california-dental-practice-act-course",
        label: "2-Hour California Dental Practice Act Course Guide",
        note: "Prerequisite details before Radiation Safety enrollment.",
      },
      {
        href: "/es/certificacion-rayos-x-dental-california",
        label: "Certificación de Rayos X Dental en California (Español)",
        note: "Resumen en español del curso de Seguridad Radiológica (X1036).",
      },
    ],
  },
  "coronal-polish": {
    faqs: [
      {
        question: "What prerequisites are required for Coronal Polish (CP148)?",
        answer:
          "Students must hold current BLS certification through AHA or ARC, 8-hour Infection Control certification, and Dental Practice Act certification before attending.",
      },
      {
        question: "How long is the Coronal Polish course and how much does it cost?",
        answer:
          `The California Dental Board-approved Coronal Polish course (provider CP148) is 12 hours and costs $500. It includes didactic instruction, lab and manikin work, a written exam, and human patient clinical requirements. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "Where is the clinical portion completed?",
        answer:
          `Clinical training takes place at the academy's designated clinical site with student-provided patients. ${CLINICAL_OUTSIDE_SITE_REQUIREMENT}`,
      },
      {
        question: "Can I take Pit & Fissure Sealants after Coronal Polish?",
        answer:
          "Yes. Completing Coronal Polish is a prerequisite for Roseville Dental Academy's Pit & Fissure Sealants course (PF186), alongside BLS, 8-hour Infection Control, and Dental Practice Act certification.",
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [
      {
        href: "/bls-cpr-1",
        label: "Prerequisite: BLS / CPR Certification ($85)",
        note: "AHA or ARC healthcare provider BLS required before attending.",
      },
      {
        href: "/infection-control",
        label: "Prerequisite: 8-Hour Infection Control (IC189)",
        note: "Board-approved 8-hour Infection Control course ($395).",
      },
      {
        href: "/sealants",
        label: "Next step: Pit & Fissure Sealants (PF186)",
        note: "16-hour Board-approved course ($550) — requires Coronal Polish.",
      },
      {
        href: "/rda-certification-courses",
        label: "All RDA Certification Courses",
        note: "See all five courses in recommended order with prices.",
      },
    ],
    relatedGuides: [
      {
        href: "/resources/california-coronal-polish-and-sealants-requirements",
        label: "Coronal Polish & Sealants Requirements in California",
        note: "Prerequisites, clinical patient expectations, and 5-year RDA windows.",
      },
      {
        href: "/resources/rda-vs-dental-assistant-california",
        label: "RDA vs. Dental Assistant in California",
        note: "How Coronal Polish fits into the California RDA licensing track.",
      },
      {
        href: "/journey",
        label: "DA to RDA Career Journey",
        note: "Step-by-step path from unlicensed DA to licensed RDA.",
      },
    ],
  },
  sealants: {
    faqs: [
      {
        question: "What prerequisites do I need before Pit & Fissure Sealants (PF186)?",
        answer:
          "Students need current BLS certification through AHA or ARC, 8-hour Infection Control certification, Dental Practice Act certification, and a Coronal Polish certificate before attending.",
      },
      {
        question: "How long is the Sealants course and what does it cost?",
        answer:
          `The California Dental Board-approved Pit & Fissure Sealants course (provider PF186) is 16 hours and costs $550. It includes didactic, laboratory, typodont, and clinical patient instruction. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "Where do I complete clinical training for Sealants?",
        answer:
          `Students complete clinical training at the academy's designated clinical site. ${CLINICAL_OUTSIDE_SITE_REQUIREMENT} Call admissions at ${PHONE} with scheduling questions.`,
      },
      {
        question: CERTIFICATE_EXPIRATION_FAQ_QUESTION,
        answer: getCertificateExpirationAnswer(),
      },
    ],
    relatedCourses: [
      {
        href: "/coronal-polish",
        label: "Prerequisite: Coronal Polish Certification (CP148)",
        note: "12-hour Board-approved course ($500) required before Sealants.",
      },
      {
        href: "/infection-control",
        label: "Prerequisite: 8-Hour Infection Control (IC189)",
        note: "Board-approved 8-hour Infection Control course ($395).",
      },
      {
        href: "/radiation-safety",
        label: "Radiation Safety / Dental X-Ray (X1036)",
        note: "32-hour Board-approved radiography course ($695).",
      },
      {
        href: "/rda-certification-courses",
        label: "Full RDA Certification Course Path",
        note: "Review all five courses in order before your RDA application.",
      },
    ],
    relatedGuides: [
      {
        href: "/resources/california-coronal-polish-and-sealants-requirements",
        label: "Coronal Polish & Sealants Requirements in California",
        note: "Prerequisites, clinical training rules, and RDA timing.",
      },
      {
        href: "/resources/course-certificates-vs-rda-license-renewal-california",
        label: "Course Certificates vs. RDA License Renewal",
        note: "Understand the 5-year application window for Sealants certificates.",
      },
      {
        href: "/journey",
        label: "DA to RDA Career Journey",
        note: "Full California RDA pathway and required course checklist.",
      },
    ],
  },
};
