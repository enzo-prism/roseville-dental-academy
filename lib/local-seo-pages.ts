import { CANCELLATION_POLICY_SUMMARY } from "@/lib/academy-policies";
import type { LiveRoute } from "@/lib/live-route-data";
import type { RdaPathCourseId } from "@/lib/rda-course-path";

// Sacramento-area "Dental Assisting School near ..." hub + city pages.
//
// Each city page is rendered from one template (components/site/local-city-page.tsx)
// but carries real, per-city details: measured drive distance/time, the actual
// roads the route uses, and city-specific commute FAQs. Do not add claims about
// where students live, placement/pass rates, pay, employers, or Spanish-speaking
// staff — none of that is verified.

export const LOCAL_SEO_BASE_PATH = "/dental-assisting-school";

export type SeoFaq = {
  question: string;
  answer: string;
};

export type LocalCity = {
  slug: string;
  name: string;
  county: "Placer County" | "Sacramento County" | "Sutter County";
  /** Origin string for the Google Maps directions link. */
  mapsOrigin: string;
  /** Where the drive was measured from, in plain words. */
  measuredFrom: string;
  drive: {
    /** Rounded, as shown on the page. */
    miles: number;
    minutes: number;
    /** Raw OSRM output, kept for auditability. */
    osrmMiles: number;
    osrmMinutes: number;
    /** Main roads, in driving order, from the OSRM step list. */
    route: string;
  };
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Short, city-specific paragraphs for the "Getting to class" section. */
  commuteNotes: string[];
  /** Optional extra city-specific sections (used to give Sacramento more depth). */
  extraSections?: { id: string; heading: string; paragraphs: string[] }[];
  highlightCourses: RdaPathCourseId[];
  faqs: SeoFaq[];
  relatedResourceSlugs: string[];
};

// Drive data source (retrieved 2026-09-24):
// - Geocoding: Nominatim (OpenStreetMap), https://nominatim.openstreetmap.org/search
//   Academy: 1271 Pleasant Grove Blvd, Roseville, CA 95747 → 38.77179, -121.31549.
//   Each city: "<City>, California, USA" → the city center point Nominatim returns.
// - Routing: public OSRM demo server, driving profile, city center → academy,
//   https://router.project-osrm.org/route/v1/driving/{lon1},{lat1};{lon2},{lat2}?steps=true
// - OSRM times assume free-flowing traffic; pages round and say "without traffic".
//   Re-measure before changing any figure.
export const localCities: LocalCity[] = [
  {
    slug: "sacramento",
    name: "Sacramento",
    county: "Sacramento County",
    mapsOrigin: "Sacramento, CA",
    measuredFrom: "downtown Sacramento",
    drive: {
      miles: 21,
      minutes: 30,
      osrmMiles: 20.7,
      osrmMinutes: 30.7,
      route: "Capital City Freeway (Business 80) to I-80 east, then Riverside Avenue, Cirby Way, and Foothills Boulevard",
    },
    title: "Dental Assisting near Sacramento | Roseville Dental Academy",
    description:
      "9-week, 210-hour dental assisting program about 30 minutes from downtown Sacramento. 1 class day a week, 64-hour internship, $2,500 tuition.",
    h1: "Dental Assisting Program for Sacramento Students",
    intro:
      "Roseville Dental Academy is about 21 miles from downtown Sacramento — roughly a 30-minute drive without traffic up the Capital City Freeway and I-80. The 9-week program meets one class day a week, so Sacramento students commute for class once a week plus one assigned internship day, instead of every day.",
    commuteNotes: [
      "From downtown, the fastest route follows the Capital City Freeway (Business 80) onto I-80 east, exits toward Riverside Avenue, and finishes on Cirby Way and Foothills Boulevard to Pleasant Grove Boulevard. Expect it to take longer during weekday rush hours.",
      "Class runs on one day a week — Monday, Friday, or Saturday, and you pick one. If you work weekdays, ask admissions about the Saturday schedule and how your assigned internship day fits.",
      "The academy is in Woodcreek Plaza on Pleasant Grove Boulevard in Roseville, in neighboring Placer County.",
    ],
    extraSections: [
      {
        id: "sacramento-week",
        heading: "What a week looks like from Sacramento",
        paragraphs: [
          "The program combines lectures and homework with in-person chairside training. Ask admissions about the lecture format for your class. You drive to Roseville for your one class day and for your assigned internship day.",
          "Over 9 weeks that adds up to 210 hours of training, including the 64-hour internship. Class days are Monday, Friday, or Saturday — separate schedules, and you attend one of them.",
        ],
      },
      {
        id: "sacramento-after",
        heading: "After the program: moving toward the RDA license",
        paragraphs: [
          "Graduates who want to grow into Registered Dental Assistant (RDA) duties can come back for the Board-approved certification courses one at a time on the scheduled course dates, without re-enrolling in the full program.",
          "The DA to RDA journey explains the full licensing path, and our Sacramento-area pay guide covers what dental assistants earn in the region.",
        ],
      },
    ],
    highlightCourses: ["bls-cpr-1", "infection-control", "radiation-safety", "coronal-polish", "sealants"],
    faqs: [
      {
        question: "How far is Roseville Dental Academy from Sacramento?",
        answer:
          "About 21 miles from downtown Sacramento, or roughly 30 minutes without traffic via the Capital City Freeway (Business 80) and I-80. Rush-hour drives take longer, so leave extra time for weekday classes.",
      },
      {
        question: "How many days a week would I drive from Sacramento?",
        answer:
          "The program is 1 class day a week (Monday, Friday, or Saturday — you pick one) plus 1 assigned internship day, over 9 weeks and 210 hours total. Admissions confirms the internship schedule when you enroll.",
      },
      {
        question: "Can I keep my Sacramento job while I train?",
        answer:
          "Class meets one day a week, so you can choose the Monday, Friday, or Saturday schedule that fits around work. Talk to admissions about how the assigned internship day fits your availability.",
      },
      {
        question: "I already work as a dental assistant in Sacramento. Which courses can I take?",
        answer:
          "Working assistants can take the stand-alone Board-approved courses without enrolling in the full program: 8-Hour Infection Control (IC189), Radiation Safety (X1036), Coronal Polish (CP148), and Pit & Fissure Sealants (PF186), plus BLS/CPR.",
      },
    ],
    relatedResourceSlugs: [
      "dental-assistant-salary-sacramento",
      "how-to-become-a-dental-assistant-in-california",
      "dental-assisting-school-cost-california",
    ],
  },
  {
    slug: "rocklin",
    name: "Rocklin",
    county: "Placer County",
    mapsOrigin: "Rocklin, CA",
    measuredFrom: "central Rocklin",
    drive: {
      miles: 6,
      minutes: 12,
      osrmMiles: 6.3,
      osrmMinutes: 11.8,
      route: "Pacific Street and Taylor Road to East Roseville Parkway, then Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Rocklin | Roseville Dental Academy",
    description:
      "Dental assisting program about 12 minutes from Rocklin by surface streets. 9 weeks, 210 hours, 1 class day a week, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Rocklin Students",
    intro:
      "From central Rocklin, Roseville Dental Academy is about 6 miles away — around 12 minutes without traffic, using surface streets rather than the freeway. The 9-week program meets one class day a week plus one assigned internship day.",
    commuteNotes: [
      "The route runs down Pacific Street and Taylor Road, then along East Roseville Parkway to Pleasant Grove Boulevard — no freeway driving needed.",
      "With class one day a week (Monday, Friday, or Saturday — pick one), a short local drive makes it easier to fit training around work or family.",
    ],
    highlightCourses: ["infection-control", "radiation-safety"],
    faqs: [
      {
        question: "How long is the drive from Rocklin to Roseville Dental Academy?",
        answer:
          "About 12 minutes and 6 miles from central Rocklin without traffic, via Pacific Street, Taylor Road, East Roseville Parkway, and Pleasant Grove Boulevard.",
      },
      {
        question: "Do I have to attend class every day?",
        answer:
          "No. The program is 1 class day a week (Monday, Friday, or Saturday — you pick one) plus 1 assigned internship day, for 9 weeks and 210 hours total.",
      },
      {
        question: "Is there anything to complete before the first class?",
        answer:
          "There are no prerequisites for the Dental Assisting Program; students must be 16 or older. Call admissions to register and confirm your start date.",
      },
    ],
    relatedResourceSlugs: [
      "how-long-does-it-take-to-become-a-dental-assistant",
      "how-to-become-a-dental-assistant-in-california",
    ],
  },
  {
    slug: "lincoln",
    name: "Lincoln",
    county: "Placer County",
    mapsOrigin: "Lincoln, CA",
    measuredFrom: "central Lincoln",
    drive: {
      miles: 9,
      minutes: 15,
      osrmMiles: 9.0,
      osrmMinutes: 15.4,
      route: "Lincoln Boulevard to Highway 65 south, then Washington Boulevard and Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Lincoln, CA | Roseville Dental Academy",
    description:
      "Dental assisting program about 15 minutes from Lincoln via Highway 65. 9 weeks, 210 hours, 1 class day a week, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Lincoln Students",
    intro:
      "Roseville Dental Academy is about 9 miles from central Lincoln — roughly 15 minutes without traffic, most of it on Highway 65. The 9-week program meets one class day a week plus one assigned internship day.",
    commuteNotes: [
      "Take Lincoln Boulevard to Highway 65 south, exit toward Washington Boulevard, and continue to Pleasant Grove Boulevard. The academy is in Woodcreek Plaza.",
      "Pick one weekly class day — Monday, Friday, or Saturday — and admissions assigns your internship day.",
    ],
    highlightCourses: ["infection-control", "coronal-polish"],
    faqs: [
      {
        question: "How far is the academy from Lincoln?",
        answer:
          "About 9 miles and 15 minutes from central Lincoln without traffic, mostly on Highway 65 south to Washington Boulevard and Pleasant Grove Boulevard.",
      },
      {
        question: "What does the program cost and how do payments work?",
        answer:
          `Tuition is $2,500. Ask admissions about current payment options. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "Which class days can I choose?",
        answer:
          "Monday, Friday, or Saturday — they are separate schedules and you attend one. You also complete 1 assigned internship day each week as part of the 64-hour internship.",
      },
    ],
    relatedResourceSlugs: [
      "dental-assisting-school-cost-california",
      "how-to-become-a-dental-assistant-in-california",
    ],
  },
  {
    slug: "folsom",
    name: "Folsom",
    county: "Sacramento County",
    mapsOrigin: "Folsom, CA",
    measuredFrom: "central Folsom",
    drive: {
      miles: 14,
      minutes: 25,
      osrmMiles: 14.2,
      osrmMinutes: 24.1,
      route: "Auburn-Folsom Road to Douglas Boulevard, then East Roseville Parkway and Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Folsom | Roseville Dental Academy",
    description:
      "Dental assisting program about 25 minutes from Folsom via Auburn-Folsom Rd and Douglas Blvd. 9 weeks, 1 class day a week, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Folsom Students",
    intro:
      "From central Folsom, Roseville Dental Academy is about 14 miles away — around 25 minutes without traffic by way of Auburn-Folsom Road and Douglas Boulevard. The 9-week program meets one class day a week plus one assigned internship day.",
    commuteNotes: [
      "The fastest route heads north on Auburn-Folsom Road, west on Douglas Boulevard, then up East Roseville Parkway to Pleasant Grove Boulevard — no freeway required.",
      "Because class meets once a week (Monday, Friday, or Saturday — pick one), the drive is a weekly commitment rather than a daily one.",
    ],
    highlightCourses: ["infection-control", "radiation-safety", "sealants"],
    faqs: [
      {
        question: "How long is the drive from Folsom to Roseville Dental Academy?",
        answer:
          "About 25 minutes and 14 miles from central Folsom without traffic, using Auburn-Folsom Road, Douglas Boulevard, and East Roseville Parkway.",
      },
      {
        question: "How long is the program?",
        answer:
          "9 weeks and 210 hours total, including a 64-hour internship. You attend 1 class day a week (Monday, Friday, or Saturday — pick one) plus 1 assigned internship day.",
      },
      {
        question: "Do I need experience or prerequisites?",
        answer:
          "No prerequisites are required; students must be 16 or older. The program is designed for entry-level students.",
      },
    ],
    relatedResourceSlugs: [
      "how-long-does-it-take-to-become-a-dental-assistant",
      "rda-vs-dental-assistant-california",
    ],
  },
  {
    slug: "citrus-heights",
    name: "Citrus Heights",
    county: "Sacramento County",
    mapsOrigin: "Citrus Heights, CA",
    measuredFrom: "central Citrus Heights",
    drive: {
      miles: 6,
      minutes: 13,
      osrmMiles: 6.3,
      osrmMinutes: 12.6,
      route: "Antelope Road and Auburn Boulevard to Riverside Avenue and Cirby Way, then north on Foothills Boulevard",
    },
    title: "Dental Assisting near Citrus Heights | Roseville Dental Academy",
    description:
      "Dental assisting program about 13 minutes from Citrus Heights via Foothills Blvd. 9 weeks, 210 hours, 1 class day a week, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Citrus Heights Students",
    intro:
      "Roseville Dental Academy is about 6 miles from central Citrus Heights — roughly 13 minutes without traffic, entirely on surface streets. The 9-week program meets one class day a week plus one assigned internship day.",
    commuteNotes: [
      "Head up Antelope Road and Auburn Boulevard, cross into Roseville on Riverside Avenue and Cirby Way, then take Foothills Boulevard north to Pleasant Grove Boulevard.",
      "Choose a Monday, Friday, or Saturday class schedule; the assigned internship day is confirmed by admissions.",
    ],
    highlightCourses: ["infection-control", "coronal-polish"],
    faqs: [
      {
        question: "How far is Roseville Dental Academy from Citrus Heights?",
        answer:
          "About 6 miles and 13 minutes from central Citrus Heights without traffic, via Auburn Boulevard, Cirby Way, and Foothills Boulevard.",
      },
      {
        question: "What happens during the internship?",
        answer:
          "The program includes a 64-hour internship component with assigned externship hours built into the 9-week schedule, so you practice in an active office environment rather than a simulation-only space.",
      },
      {
        question: "How do I reserve a spot?",
        answer:
          "Call admissions at 916-888-9821 or send the request form on this page. Admissions will confirm current payment options and availability.",
      },
    ],
    relatedResourceSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "dental-assisting-school-cost-california",
    ],
  },
  {
    slug: "auburn",
    name: "Auburn",
    county: "Placer County",
    mapsOrigin: "Auburn, CA",
    measuredFrom: "central Auburn",
    drive: {
      miles: 18,
      minutes: 25,
      osrmMiles: 18.1,
      osrmMinutes: 24.1,
      route: "I-80 west to Highway 65, then Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Auburn, CA | Roseville Dental Academy",
    description:
      "Dental assisting program about 25 minutes from Auburn via I-80 and Highway 65. 9 weeks, 210 hours, 1 class day a week, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Auburn Students",
    intro:
      "From central Auburn, Roseville Dental Academy is about 18 miles down I-80 — roughly 25 minutes without traffic. The 9-week program meets one class day a week plus one assigned internship day, so the drive is weekly rather than daily.",
    commuteNotes: [
      "Take I-80 west for about 13 miles, merge onto Highway 65, and exit at Pleasant Grove Boulevard. The academy is in Woodcreek Plaza.",
      "Choose one class schedule — Monday, Friday, or Saturday. Admissions confirms available dates and your assigned internship day.",
    ],
    highlightCourses: ["radiation-safety", "coronal-polish", "sealants"],
    faqs: [
      {
        question: "How long is the drive from Auburn?",
        answer:
          "About 25 minutes and 18 miles from central Auburn without traffic: I-80 west to Highway 65, then the Pleasant Grove Boulevard exit.",
      },
      {
        question: "How many times a week do I come to Roseville?",
        answer:
          "Class meets 1 day a week (Monday, Friday, or Saturday — you pick one), plus 1 assigned internship day, for 9 weeks.",
      },
      {
        question: "Does the academy help with finding a job afterward?",
        answer:
          "The program includes resume and job assistance to help you prepare for an entry-level position in a dental office.",
      },
    ],
    relatedResourceSlugs: [
      "how-long-does-it-take-to-become-a-dental-assistant",
      "rda-vs-dental-assistant-california",
    ],
  },
  // Drive data source for the 8 cities below (retrieved 2026-12-07 via Nominatim + OSRM):
  // Same academy coordinates (38.77179, -121.31549), driving profile, without traffic.
  {
    slug: "granite-bay",
    name: "Granite Bay",
    county: "Placer County",
    mapsOrigin: "Granite Bay, CA",
    measuredFrom: "central Granite Bay",
    drive: {
      miles: 10,
      minutes: 19,
      osrmMiles: 9.9,
      osrmMinutes: 18.9,
      route: "Barton Road and Douglas Boulevard to East Roseville Parkway, then Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Granite Bay | Roseville Dental Academy",
    description:
      "Dental assisting school about 19 minutes from Granite Bay via Douglas Blvd and East Roseville Pkwy. 9 weeks, 1 class day/week, $2,500 tuition.",
    h1: "Dental Assisting Program for Granite Bay Students",
    intro:
      "Roseville Dental Academy is about 10 miles from central Granite Bay — roughly 19 minutes without traffic using local Placer County surface streets. With class meeting one day a week plus one assigned internship day, training fits cleanly around work or family.",
    commuteNotes: [
      "Head west via Barton Road and Douglas Boulevard, turn north onto East Roseville Parkway, and continue straight onto Pleasant Grove Boulevard — no freeway needed.",
      "Pick one weekly class schedule (Monday, Friday, or Saturday); admissions confirms your assigned internship day when you enroll.",
    ],
    highlightCourses: ["infection-control", "radiation-safety"],
    faqs: [
      {
        question: "How far is Roseville Dental Academy from Granite Bay?",
        answer:
          "About 10 miles and 19 minutes from central Granite Bay without traffic, via Barton Road, Douglas Boulevard, East Roseville Parkway, and Pleasant Grove Boulevard.",
      },
      {
        question: "Do Granite Bay students need prior experience to start?",
        answer:
          "No. There are no prerequisites for the 9-week Dental Assisting Program; students must be 16 or older.",
      },
      {
        question: "Can working dental assistants from Granite Bay take individual certification courses?",
        answer:
          "Yes. Standalone courses include BLS/CPR ($85), 8-Hour Infection Control IC189 ($395), Radiation Safety X1036 ($695), Coronal Polish CP148 ($500), and Pit & Fissure Sealants PF186 ($550).",
      },
    ],
    relatedResourceSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "dental-assisting-school-cost-california",
    ],
  },
  {
    slug: "antelope",
    name: "Antelope",
    county: "Sacramento County",
    mapsOrigin: "Antelope, CA",
    measuredFrom: "central Antelope",
    drive: {
      miles: 6,
      minutes: 11,
      osrmMiles: 5.9,
      osrmMinutes: 11.1,
      route: "Antelope North Road and PFE Road to Foothills Boulevard, then Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Antelope, CA | Roseville Dental Academy",
    description:
      "Dental assisting school just 11 minutes from Antelope via PFE Rd and Foothills Blvd. 9 weeks, 210 hours, 64-hour internship, $2,500 tuition.",
    h1: "Dental Assisting Program for Antelope Students",
    intro:
      "From central Antelope, Roseville Dental Academy is only about 6 miles away — roughly 11 minutes without traffic, straight up into west Roseville on surface streets. It is one of the shortest commutes in the Sacramento area.",
    commuteNotes: [
      "Take Antelope North Road to PFE Road, cross into Roseville, and head north on Foothills Boulevard to Pleasant Grove Boulevard — no freeway required.",
      "The 9-week program meets one class day a week (Monday, Friday, or Saturday — pick one) plus one assigned internship day.",
    ],
    highlightCourses: ["bls-cpr-1", "infection-control", "radiation-safety"],
    faqs: [
      {
        question: "How long is the drive from Antelope to Roseville Dental Academy?",
        answer:
          "About 6 miles and 11 minutes from central Antelope without traffic, via Antelope North Road, PFE Road, Foothills Boulevard, and Pleasant Grove Boulevard.",
      },
      {
        question: "What does the 9-week program cost?",
        answer: `Tuition is $2,500 for the 9-week, 210-hour program including the 64-hour internship. Ask admissions about current payment options. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "Can I take only the Dental X-Ray or Infection Control class?",
        answer:
          "Yes. Working assistants can enroll in individual Board-approved courses — including 8-Hour Infection Control (IC189) and 32-Hour Radiation Safety (X1036) — without taking the full program.",
      },
    ],
    relatedResourceSlugs: [
      "how-to-become-a-dental-assistant-in-california",
      "how-long-does-it-take-to-become-a-dental-assistant",
    ],
  },
  {
    slug: "orangevale",
    name: "Orangevale",
    county: "Sacramento County",
    mapsOrigin: "Orangevale, CA",
    measuredFrom: "central Orangevale",
    drive: {
      miles: 11,
      minutes: 20,
      osrmMiles: 10.6,
      osrmMinutes: 19.7,
      route: "Hazel Avenue and Sierra College Boulevard to East Roseville Parkway, then Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Orangevale | Roseville Dental Academy",
    description:
      "Dental assisting school about 20 minutes from Orangevale via Hazel Ave and East Roseville Pkwy. 9 weeks, 1 class day/week, $2,500 tuition.",
    h1: "Dental Assisting Program for Orangevale Students",
    intro:
      "Roseville Dental Academy is about 11 miles north of central Orangevale — roughly a 20-minute drive without traffic straight up Hazel Avenue and Sierra College Boulevard. Class meets just one day a week plus one assigned internship day.",
    commuteNotes: [
      "Head north on Hazel Avenue into Sierra College Boulevard, turn west onto East Roseville Parkway, and follow it straight to Pleasant Grove Boulevard.",
      "Choose a Monday, Friday, or Saturday class day to keep your weekly schedule manageable alongside work.",
    ],
    highlightCourses: ["infection-control", "radiation-safety", "coronal-polish"],
    faqs: [
      {
        question: "How far is the academy from Orangevale?",
        answer:
          "About 11 miles and 20 minutes from central Orangevale without traffic, via Hazel Avenue, Sierra College Boulevard, East Roseville Parkway, and Pleasant Grove Boulevard.",
      },
      {
        question: "How many hours is the Dental Assisting Program?",
        answer:
          "210 hours over 9 weeks, including a 64-hour internship in a working dental office setting.",
      },
      {
        question: "Do you offer dental front desk training near Orangevale?",
        answer:
          "Yes. Roseville Dental Academy also offers a separate 8-week Dental Front Desk & Receptionist program ($2,495) with Wednesday evening Zoom lectures and Saturday in-office sessions.",
      },
    ],
    relatedResourceSlugs: [
      "accelerated-dental-assisting-vs-community-college-sacramento",
      "dental-assisting-school-cost-california",
    ],
  },
  {
    slug: "fair-oaks",
    name: "Fair Oaks",
    county: "Sacramento County",
    mapsOrigin: "Fair Oaks, CA",
    measuredFrom: "central Fair Oaks",
    drive: {
      miles: 13,
      minutes: 25,
      osrmMiles: 12.7,
      osrmMinutes: 24.8,
      route: "Fair Oaks Boulevard and Sunrise Boulevard to Cirby Way, then Foothills Boulevard and Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Fair Oaks | Roseville Dental Academy",
    description:
      "Dental assisting school about 25 minutes from Fair Oaks via Sunrise Blvd and Foothills Blvd. 9 weeks, 210 hours, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Fair Oaks Students",
    intro:
      "From central Fair Oaks, Roseville Dental Academy is about 13 miles north — roughly 25 minutes without traffic up Sunrise Boulevard and Foothills Boulevard. Students attend one weekly class day and one assigned internship day for 9 weeks.",
    commuteNotes: [
      "Take Fair Oaks Boulevard to Sunrise Boulevard north into Roseville, turn left on Cirby Way, then head north on Foothills Boulevard to Pleasant Grove Boulevard.",
      "With Monday, Friday, and Saturday class options (pick one), Fair Oaks students only commute for class once a week.",
    ],
    highlightCourses: ["infection-control", "radiation-safety", "sealants"],
    faqs: [
      {
        question: "How long is the commute from Fair Oaks to Roseville Dental Academy?",
        answer:
          "About 13 miles and 25 minutes from central Fair Oaks without traffic, via Fair Oaks Boulevard, Sunrise Boulevard, Cirby Way, and Foothills Boulevard.",
      },
      {
        question: "What makes Roseville Dental Academy different from a classroom-only program?",
        answer:
          "Students train inside a working dental office with hands-on chairside practice, instructor coaching, a 64-hour internship, and resume and job-application support.",
      },
      {
        question: "Can Fair Oaks dental offices send staff for 8-hour Infection Control or X-ray certification?",
        answer:
          "Yes. Local dental practices regularly register new hires and working assistants for IC189 Infection Control, X1036 Radiation Safety, CP148 Coronal Polish, PF186 Sealants, and BLS/CPR.",
      },
    ],
    relatedResourceSlugs: [
      "accelerated-dental-assisting-vs-community-college-sacramento",
      "how-to-get-dental-xray-certified-california",
    ],
  },
  {
    slug: "carmichael",
    name: "Carmichael",
    county: "Sacramento County",
    mapsOrigin: "Carmichael, CA",
    measuredFrom: "central Carmichael",
    drive: {
      miles: 13,
      minutes: 24,
      osrmMiles: 13.1,
      osrmMinutes: 24.1,
      route: "Fair Oaks Boulevard, Manzanita Avenue, and I-80 east to Riverside Avenue, Cirby Way, and Foothills Boulevard",
    },
    title: "Dental Assisting near Carmichael | Roseville Dental Academy",
    description:
      "Dental assisting program about 24 minutes from Carmichael via I-80 east and Foothills Blvd. 9 weeks, 1 class day/week, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Carmichael Students",
    intro:
      "Roseville Dental Academy is about 13 miles northeast of central Carmichael — roughly 24 minutes without traffic via I-80 east and Foothills Boulevard. Because class meets once a week, Carmichael students avoid a daily commute.",
    commuteNotes: [
      "Head north via Manzanita Avenue and Madison Avenue to I-80 east, exit toward Riverside Avenue, and follow Cirby Way and Foothills Boulevard to Pleasant Grove Boulevard.",
      "Choose the Monday, Friday, or Saturday class track; admissions confirms your assigned weekly internship day.",
    ],
    highlightCourses: ["infection-control", "radiation-safety", "coronal-polish"],
    faqs: [
      {
        question: "How far is Roseville Dental Academy from Carmichael?",
        answer:
          "About 13 miles and 24 minutes from central Carmichael without traffic, via Manzanita Avenue, I-80 east, Riverside Avenue, Cirby Way, and Foothills Boulevard.",
      },
      {
        question: "Can I attend on Saturdays if I work weekdays in Carmichael?",
        answer:
          "Class schedules are offered on Monday, Friday, or Saturday (separate schedules — pick one). Ask admissions about upcoming Saturday availability and how your assigned internship day fits your schedule.",
      },
      {
        question: "Does the academy help graduates look for dental assisting jobs?",
        answer:
          "Yes. The program includes resume and job-application help plus access to the academy's private student and alumni job board where local offices post openings.",
      },
    ],
    relatedResourceSlugs: [
      "dental-assistant-salary-sacramento",
      "how-to-become-a-dental-assistant-in-california",
    ],
  },
  {
    slug: "rancho-cordova",
    name: "Rancho Cordova",
    county: "Sacramento County",
    mapsOrigin: "Rancho Cordova, CA",
    measuredFrom: "central Rancho Cordova",
    drive: {
      miles: 16,
      minutes: 30,
      osrmMiles: 15.9,
      osrmMinutes: 30.2,
      route: "Folsom Boulevard and Sunrise Boulevard north to Cirby Way, Foothills Boulevard, and Pleasant Grove Boulevard",
    },
    title: "Dental Assisting near Rancho Cordova | Roseville Dental Academy",
    description:
      "Dental assisting school about 30 minutes from Rancho Cordova via Sunrise Blvd. 9 weeks, 210 hours, 1 class day/week, 64-hour internship, $2,500.",
    h1: "Dental Assisting Program for Rancho Cordova Students",
    intro:
      "From central Rancho Cordova, Roseville Dental Academy is about 16 miles north — roughly 30 minutes without traffic straight up Sunrise Boulevard into Roseville. Class meets one day a week plus one assigned internship day over 9 weeks.",
    commuteNotes: [
      "Head north from Folsom Boulevard onto Sunrise Boulevard, stay straight into Roseville, turn west on Cirby Way, and finish north on Foothills Boulevard to Pleasant Grove Boulevard.",
      "Expect slower traffic along Sunrise Boulevard during weekday rush hours; Saturday classes are often the quickest drive.",
    ],
    highlightCourses: ["infection-control", "radiation-safety", "coronal-polish"],
    faqs: [
      {
        question: "How long is the drive from Rancho Cordova to Roseville Dental Academy?",
        answer:
          "About 16 miles and 30 minutes from central Rancho Cordova without traffic, straight north via Sunrise Boulevard, Cirby Way, and Foothills Boulevard.",
      },
      {
        question: "How much does the 9-week Dental Assisting Program cost?",
        answer: `Tuition is $2,500 for the 9-week, 210-hour program with a 64-hour internship. Individual certification courses are listed separately on the registration form. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "Can I take RDA certification courses if I already work in a Rancho Cordova office?",
        answer:
          "Yes. You can register individually for BLS/CPR, 8-Hour Infection Control (IC189), Radiation Safety (X1036), Coronal Polish (CP148), and Pit & Fissure Sealants (PF186).",
      },
    ],
    relatedResourceSlugs: [
      "dental-assistant-salary-sacramento",
      "how-to-get-dental-xray-certified-california",
    ],
  },
  {
    slug: "natomas",
    name: "Natomas",
    county: "Sacramento County",
    mapsOrigin: "Natomas, Sacramento, CA",
    measuredFrom: "Natomas in north Sacramento",
    drive: {
      miles: 22,
      minutes: 31,
      osrmMiles: 21.8,
      osrmMinutes: 31.0,
      route: "I-80 east (North Sacramento Beltline) to Riverside Avenue, Cirby Way, and Foothills Boulevard",
    },
    title: "Dental Assisting near Natomas | Roseville Dental Academy",
    description:
      "Dental assisting school about 31 minutes from Natomas via I-80 east. 9-week, 210-hour hands-on program, 1 class day/week, $2,500 tuition.",
    h1: "Dental Assisting Program for Natomas Students",
    intro:
      "Roseville Dental Academy is about 22 miles from Natomas — roughly 31 minutes without traffic heading straight east on I-80 into Roseville. Because class meets one day a week plus one assigned internship day, the weekly trip is straightforward.",
    commuteNotes: [
      "Merge onto I-80 east from Natomas, exit toward Riverside Avenue in Roseville, and follow Cirby Way and Foothills Boulevard north to Pleasant Grove Boulevard.",
      "Leave extra time during weekday I-80 rush hours, or ask admissions about Saturday class availability.",
    ],
    highlightCourses: ["bls-cpr-1", "infection-control", "radiation-safety"],
    faqs: [
      {
        question: "How far is Roseville Dental Academy from Natomas?",
        answer:
          "About 22 miles and 31 minutes from Natomas without traffic, via I-80 east to Riverside Avenue, Cirby Way, and Foothills Boulevard.",
      },
      {
        question: "Is there also a Dental Front Desk program accessible from Natomas?",
        answer:
          "Yes. Our 8-week Dental Front Desk & Receptionist program ($2,495) uses Wednesday evening Zoom lectures plus half-day Saturday in-office training at Sacramento Dental Medicine.",
      },
      {
        question: "What age and prerequisites are required to enroll in Dental Assisting?",
        answer:
          "There are no prerequisites; students must be 16 or older.",
      },
    ],
    relatedResourceSlugs: [
      "dental-assistant-vs-dental-front-desk",
      "how-to-become-a-dental-assistant-in-california",
    ],
  },
  {
    slug: "yuba-city",
    name: "Yuba City",
    county: "Sutter County",
    mapsOrigin: "Yuba City, CA",
    measuredFrom: "central Yuba City",
    drive: {
      miles: 35,
      minutes: 48,
      osrmMiles: 35.4,
      osrmMinutes: 48.3,
      route: "Highway 20 east to Highway 65 south, then Washington Boulevard and Pleasant Grove Boulevard",
    },
    title: "Dental Assisting & RDA Courses near Yuba City | Roseville",
    description:
      "Dental assisting & Board-approved X-ray, Infection Control, Coronal Polish, and Sealants courses about 48 minutes south of Yuba City via Hwy 65.",
    h1: "Dental Assisting Program for Yuba City Students",
    intro:
      "From central Yuba City, Roseville Dental Academy is about 35 miles south down Highway 65 — roughly 48 minutes without traffic. Students and working assistants from Yuba City and Marysville make the trip once a week for the 9-week program or for Board-approved standalone courses.",
    commuteNotes: [
      "Cross from Yuba City on Highway 20, take Highway 65 south past Lincoln into Roseville, exit at Washington Boulevard, and head west to Pleasant Grove Boulevard.",
      "Because the 9-week Dental Assisting Program meets just 1 class day per week — and standalone certifications like X-Ray (X1036), Infection Control (IC189), Coronal Polish (CP148), and Sealants (PF186) run on scheduled dates — commuting down Highway 65 is practical without moving.",
    ],
    highlightCourses: ["infection-control", "radiation-safety", "coronal-polish", "sealants"],
    faqs: [
      {
        question: "How far is Roseville Dental Academy from Yuba City?",
        answer:
          "About 35 miles and 48 minutes from central Yuba City without traffic, via Highway 20, Highway 65 south, Washington Boulevard, and Pleasant Grove Boulevard.",
      },
      {
        question: "Which Board-approved RDA courses can Yuba City dental assistants take in Roseville?",
        answer:
          "Working dental assistants from Yuba City and Sutter County can enroll individually in 8-Hour Infection Control (IC189), 32-Hour Radiation Safety / X-Ray (X1036), 12-Hour Coronal Polish (CP148), 16-Hour Pit & Fissure Sealants (PF186), and 3-Hour BLS/CPR.",
      },
      {
        question: "How often do 9-week Dental Assisting students drive from Yuba City?",
        answer:
          "The 9-week program meets 1 class day per week (Monday, Friday, or Saturday — pick one) plus 1 assigned internship day.",
      },
    ],
    relatedResourceSlugs: [
      "how-to-get-dental-xray-certified-california",
      "california-coronal-polish-and-sealants-requirements",
      "how-to-become-a-dental-assistant-in-california",
    ],
  },
];

export const LOCAL_HUB_TITLE = "Dental Assisting School near Sacramento | Roseville Dental Academy";
export const LOCAL_HUB_H1 = "Dental Assisting School near Sacramento";
export const LOCAL_HUB_DESCRIPTION =
  "9-week dental assisting program in Roseville serving Sacramento, Rocklin, Lincoln, Folsom, Citrus Heights, Auburn, Granite Bay, Fair Oaks, and nearby cities.";

export const LOCAL_HUB_INTRO =
  "Roseville Dental Academy is in Woodcreek Plaza on Pleasant Grove Boulevard in Roseville, a short drive from much of the Sacramento region. The 9-week, 210-hour Dental Assisting Program meets one class day a week plus one assigned internship day, so the trip to Roseville is a weekly one. Pick your area below for measured drive times, routes, and local FAQs.";

export const localHubFaqs: SeoFaq[] = [
  {
    question: "Where is Roseville Dental Academy?",
    answer:
      "1271 Pleasant Grove Boulevard, Ste. 100, Roseville, California 95747, in Woodcreek Plaza.",
  },
  {
    question: "How often do students need to come to Roseville?",
    answer:
      "The program is 1 class day a week (Monday, Friday, or Saturday — pick one) plus 1 assigned internship day, for 9 weeks and 210 hours total. Ask admissions about lecture delivery for your class.",
  },
  {
    question: "How were the drive times on these pages measured?",
    answer:
      "Using OpenStreetMap routing from each city's center to the academy, without traffic. Rush-hour drives take longer, so use the Google Maps directions link on each page for a live estimate.",
  },
];

export function localCityPath(slug: string): string {
  return `${LOCAL_SEO_BASE_PATH}/${slug}`;
}

export function getLocalCity(slug: string): LocalCity | undefined {
  return localCities.find((city) => city.slug === slug);
}

/** Synthetic LiveRoute for React-owned SEO pages (same shape as /journey and /resources). */
export function buildSeoLandingRoute(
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

export const localHubRoute: LiveRoute = buildSeoLandingRoute(
  LOCAL_SEO_BASE_PATH,
  "dental-assisting-school",
  LOCAL_HUB_TITLE,
  LOCAL_HUB_DESCRIPTION,
);

export function localRouteForCity(city: LocalCity): LiveRoute {
  return buildSeoLandingRoute(
    localCityPath(city.slug),
    `dental-assisting-school-${city.slug}`,
    city.title,
    city.description,
  );
}

export function getLocalSeoSitemapRoutes(): LiveRoute[] {
  return [localHubRoute, ...localCities.map(localRouteForCity)];
}
