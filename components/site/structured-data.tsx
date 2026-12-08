import { academyInstructors } from "@/lib/academy-instructors";
import { getUpcomingCourseSchedule, type CourseScheduleId } from "@/lib/course-schedule";
import {
  siteContact,
  socialLinks,
  studentFaqHighlights,
} from "@/lib/site-data";
import { getSiteUrl } from "@/lib/site-config";
import type { ResourceArticle } from "@/lib/resource-articles";
import type { SpanishGuide } from "@/lib/spanish-guides";

const STREET_ADDRESS = "1271 Pleasant Grove Boulevard, Ste. 100";
const ADDRESS_LOCALITY = "Roseville";
const ADDRESS_REGION = "CA";
const POSTAL_CODE = "95747";
const COUNTRY = "US";
const GEO_LATITUDE = 38.7717804;
const GEO_LONGITUDE = -121.3154872;
const GOOGLE_MAPS_CID_URL =
  "https://maps.google.com/maps?cid=11613766695697697595";

const COURSE_SCHEMA_BY_PATH: Record<
  string,
  {
    name: string;
    description: string;
    courseCode?: string;
    courseMode?: "Blended" | "Onsite";
    price: number;
    scheduleId: CourseScheduleId;
    timeRequired?: string;
    duration?: string;
  }
> = {
  "/dental-assisting-program": {
    name: "Dental Assisting Program",
    description:
      "Nine-week, 210-hour dental assisting training with lectures, hands-on chairside instruction, resume and job assistance, and a 64-hour internship.",
    price: 2500,
    scheduleId: "dental-assisting-program",
    timeRequired: "PT210H",
  },
  "/dental-front-desk-program": {
    name: "Dental Front Desk / Receptionist Program",
    description:
      "Eight-week beginner dental front desk and receptionist training: phones, scheduling, insurance basics, HIPAA, and a one-day externship. Wednesday evening Zoom lectures plus half-day Saturday training in a dental office.",
    courseMode: "Blended",
    price: 2495,
    scheduleId: "dental-front-desk-program",
    duration: "P8W",
  },
  "/bls-cpr-1": {
    name: "BLS/CPR Certification for Healthcare Providers",
    description:
      "Initial and renewal Basic Life Support / CPR training for dental healthcare providers. Three-hour course. See the course schedule for upcoming dates.",
    courseMode: "Onsite",
    price: 85,
    scheduleId: "bls-cpr-1",
    timeRequired: "PT3H",
  },
  "/infection-control": {
    name: "Dental Infection Control Course",
    description:
      "California Dental Board approved 8-hour infection control course (provider IC189). Confirm current training requirements for your role and licensure or permit path.",
    courseCode: "IC189",
    courseMode: "Onsite",
    price: 395,
    scheduleId: "infection-control",
    timeRequired: "PT8H",
  },
  "/radiation-safety": {
    name: "Dental Radiation Safety & X-Ray Course",
    description:
      "California Dental Board approved 32-hour radiation safety and dental X-ray course (provider X1036) for dental personnel and dentists.",
    courseCode: "X1036",
    courseMode: "Onsite",
    price: 695,
    scheduleId: "radiation-safety",
    timeRequired: "PT32H",
  },
  "/coronal-polish": {
    name: "Coronal Polish Certification",
    description:
      "California Dental Board approved 12-hour coronal polish course (provider CP148) for eligible dental assistants. Includes didactic, lab, manikin, written exam, and clinical requirements.",
    courseCode: "CP148",
    courseMode: "Onsite",
    price: 500,
    scheduleId: "coronal-polish",
    timeRequired: "PT12H",
  },
  "/sealants": {
    name: "Pit & Fissure Sealants Certification",
    description:
      "California Dental Board approved 16-hour pit and fissure sealants course (provider PF186) for eligible dental assistants and RDAs.",
    courseCode: "PF186",
    courseMode: "Onsite",
    price: 550,
    scheduleId: "sealants",
    timeRequired: "PT16H",
  },
};

type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | JsonLdValue[]
  | { [key: string]: JsonLdValue };

function StructuredDataScript({ id, data }: { id: string; data: JsonLdValue }) {
  return (
    <script
      type="application/ld+json"
      id={id}
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

function buildOrganizationData() {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${siteUrl}#organization`,
    name: siteContact.school,
    url: siteUrl,
    logo: `${siteUrl}/assets/homepage/logo-seal.jpg`,
    image: `${siteUrl}/assets/homepage/logo-seal.jpg`,
    telephone: siteContact.phone,
    email: siteContact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: STREET_ADDRESS,
      addressLocality: ADDRESS_LOCALITY,
      addressRegion: ADDRESS_REGION,
      postalCode: POSTAL_CODE,
      addressCountry: COUNTRY,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: GEO_LATITUDE,
      longitude: GEO_LONGITUDE,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Monday",
        opens: "09:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Tuesday",
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Wednesday",
        opens: "08:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Thursday",
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Friday",
        opens: "09:00",
        closes: "15:00",
      },
    ],
    hasMap: GOOGLE_MAPS_CID_URL,
    sameAs: socialLinks.map((link) => link.href),
    areaServed: { "@type": "AdministrativeArea", name: "Greater Sacramento" },
  } satisfies JsonLdValue;
}

function buildWebsiteData() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}#website`,
    url: siteUrl,
    name: siteContact.school,
    publisher: { "@id": `${siteUrl}#organization` },
    inLanguage: "en-US",
  } satisfies JsonLdValue;
}

export function GlobalStructuredData() {
  return (
    <>
      <StructuredDataScript id="rda-ld-organization" data={buildOrganizationData()} />
      <StructuredDataScript id="rda-ld-website" data={buildWebsiteData()} />
    </>
  );
}

export function CourseListStructuredData() {
  const siteUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: Object.keys(COURSE_SCHEMA_BY_PATH).map(
      (path, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}${path}`,
      }),
    ),
  } satisfies JsonLdValue;

  return <StructuredDataScript id="rda-ld-course-list" data={data} />;
}

function buildCourseLocation(): JsonLdValue {
  return {
    "@type": "Place",
    name: siteContact.school,
    address: {
      "@type": "PostalAddress",
      streetAddress: STREET_ADDRESS,
      addressLocality: ADDRESS_LOCALITY,
      addressRegion: ADDRESS_REGION,
      postalCode: POSTAL_CODE,
      addressCountry: COUNTRY,
    },
  };
}

function buildCourseInstances(
  scheduleId: CourseScheduleId,
  courseMode?: "Blended" | "Onsite",
  courseWorkload?: string,
  duration?: string,
): JsonLdValue[] {
  // Omit sold-out dates so crawlers do not advertise Full classes as open.
  // Visible page badges still list those dates; schema follows the next-open list.
  return getUpcomingCourseSchedule(scheduleId)
    .filter((entry) => entry.status !== "full")
    .map((entry) => ({
      "@type": "CourseInstance",
      ...(courseMode ? { courseMode } : {}),
      startDate: entry.isoDate,
      location: scheduleId === "dental-front-desk-program"
        ? { "@type": "Place", name: "Sacramento Dental Medicine", url: "https://sacramentodentalmedicine.com/" }
        : buildCourseLocation(),
      ...(duration ? { duration } : {}),
      ...(courseWorkload ? { courseWorkload } : {}),
    }));
}

export function CourseStructuredData({ path }: { path: string }) {
  const courseInfo = COURSE_SCHEMA_BY_PATH[path];
  if (!courseInfo) {
    return null;
  }

  const siteUrl = getSiteUrl();
  const instances = buildCourseInstances(
    courseInfo.scheduleId,
    courseInfo.courseMode,
    courseInfo.timeRequired,
    courseInfo.duration,
  );
  const data = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: courseInfo.name,
    description: courseInfo.description,
    url: `${siteUrl}${path}`,
    provider: { "@id": `${siteUrl}#organization` },
    educationalLevel: "vocational",
    inLanguage: "en-US",
    offers: {
      "@type": "Offer",
      category: "Paid",
      price: courseInfo.price,
      priceCurrency: "USD",
    },
    ...(instances.length > 0 ? { hasCourseInstance: instances } : {}),
    ...(courseInfo.courseCode ? { courseCode: courseInfo.courseCode } : {}),
    ...(courseInfo.timeRequired ? { timeRequired: courseInfo.timeRequired } : {}),
  } satisfies JsonLdValue;

  return <StructuredDataScript id={`rda-ld-course-${path.slice(1)}`} data={data} />;
}

export function FaqListStructuredData({
  id,
  faqs,
}: {
  id: string;
  faqs: readonly { question: string; answer: string }[];
}) {
  if (faqs.length === 0) {
    return null;
  }

  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  } satisfies JsonLdValue;

  return <StructuredDataScript id={id} data={data} />;
}

export function FaqStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    // Mirror the FAQ cards visible on /faqs-1 so the markup matches the page.
    mainEntity: studentFaqHighlights.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  } satisfies JsonLdValue;

  return <StructuredDataScript id="rda-ld-faq" data={data} />;
}

export function BreadcrumbStructuredData({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  if (items.length === 0) {
    return null;
  }

  const siteUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path === "/" ? "" : item.path}`,
    })),
  } satisfies JsonLdValue;

  return <StructuredDataScript id="rda-ld-breadcrumb" data={data} />;
}

export function InstructorsStructuredData() {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/meet-the-instructors`;
  const team: JsonLdValue[] = [
    ...academyInstructors.map((instructor) => ({
      "@type": "Person",
      name: instructor.name,
      jobTitle: instructor.credential,
      description: instructor.summary,
      image: `${siteUrl}${instructor.image}`,
      url: pageUrl,
      worksFor: { "@id": `${siteUrl}#organization` },
    })),
    {
      "@type": "Person",
      name: "Dr. Michael Narodovich",
      alternateName: "Dr. Mike",
      jobTitle: "Dentist & Clinical Educator",
      url: pageUrl,
      worksFor: { "@id": `${siteUrl}#organization` },
    },
  ];

  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Roseville Dental Academy Instructors",
    url: pageUrl,
    itemListElement: team.map((person, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: person,
    })),
  } satisfies JsonLdValue;

  return <StructuredDataScript id="rda-ld-instructors" data={data} />;
}

export function ResourceArticleStructuredData({
  article,
  path,
}: {
  article: ResourceArticle;
  path: string;
}) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${path}`;

  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.h1,
    description: article.description,
    url,
    mainEntityOfPage: url,
    isPartOf: { "@id": `${siteUrl}#website` },
    image: `${siteUrl}${article.heroImage.src}`,
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    inLanguage: "en-US",
    articleSection: article.category,
    author: { "@id": `${siteUrl}#organization` },
    publisher: { "@id": `${siteUrl}#organization` },
  } satisfies JsonLdValue;

  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  } satisfies JsonLdValue;

  return (
    <>
      <StructuredDataScript id={`rda-ld-article-${article.slug}`} data={articleData} />
      {article.faqs.length > 0 ? (
        <StructuredDataScript id={`rda-ld-article-faq-${article.slug}`} data={faqData} />
      ) : null}
    </>
  );
}

export function SpanishGuideStructuredData({
  guide,
  path,
}: {
  guide: SpanishGuide;
  path: string;
}) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${path}`;

  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.description,
    url,
    mainEntityOfPage: url,
    isPartOf: { "@id": `${siteUrl}#website` },
    image: `${siteUrl}/assets/live/programs/dental-assisting-chairside.jpg`,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    inLanguage: "es-US",
    articleSection: guide.eyebrow,
    author: { "@id": `${siteUrl}#organization` },
    publisher: { "@id": `${siteUrl}#organization` },
  } satisfies JsonLdValue;

  return <StructuredDataScript id={`rda-ld-es-article-${guide.slug}`} data={articleData} />;
}
