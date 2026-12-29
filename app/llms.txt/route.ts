import { daLectureAnswer, daTuitionAnswer } from "@/lib/academy-catalog";
import { getAvailableCourseDateList } from "@/lib/course-schedule";
import { frontOfficeProgram } from "@/lib/front-office-program";
import {
  LOCAL_HUB_DESCRIPTION,
  LOCAL_HUB_H1,
  LOCAL_SEO_BASE_PATH,
  localCities,
  localCityPath,
} from "@/lib/local-seo-pages";
import { resourceArticlePath, resourceArticles } from "@/lib/resource-articles";
import {
  dentalOfficesRoute,
  rdaCoursesRoute,
  spanishDaRoute,
} from "@/lib/seo-landing-pages";
import {
  NEW_YEAR_FRONT_OFFICE_PATH,
  NEW_YEAR_HUB_PATH,
} from "@/lib/new-year-campaign";
import { SITE_URL } from "@/lib/site-config";
import { googleReviewsAggregate } from "@/lib/site-data";
import { spanishGuidePath, spanishGuides } from "@/lib/spanish-guides";

export const dynamic = "force-static";

const guidesSection = resourceArticles
  .map(
    (article) =>
      `- [${article.h1}](${SITE_URL}${resourceArticlePath(article.slug)}): ${article.description}`,
  )
  .join("\n");

const spanishGuidesSection = spanishGuides
  .map(
    (guide) =>
      `- [${guide.h1}](${SITE_URL}${spanishGuidePath(guide.slug)}): ${guide.description}`,
  )
  .join("\n");

const areasSection = [
  `- [${LOCAL_HUB_H1}](${SITE_URL}${LOCAL_SEO_BASE_PATH}): ${LOCAL_HUB_DESCRIPTION}`,
  ...localCities.map(
    (city) =>
      `- [${city.h1}](${SITE_URL}${localCityPath(city.slug)}): About ${city.drive.miles} miles / ${city.drive.minutes} minutes from ${city.measuredFrom} without traffic, via ${city.drive.route}.`,
  ),
].join("\n");

const LLMS_BODY = `# Roseville Dental Academy

> Roseville Dental Academy is a dental training school in Roseville, California. The academy offers a 9-week dental assisting program plus standalone courses for BLS/CPR, infection control, radiation safety, coronal polish, and pit and fissure sealants.

## Contact

- Address: 1271 Pleasant Grove Boulevard, Ste. 100, Roseville, California 95747
- Phone: 916-888-9821
- Email: rosevilledentalacademy@gmail.com
- Office hours: Mon 9AM-5PM, Tue 9AM-6PM, Wed 8AM-5PM, Thu 9AM-6PM, Fri 9AM-3PM. Saturday office closed (scheduled classes only). Sunday closed.

## Programs

- [${frontOfficeProgram.name}](${SITE_URL}${frontOfficeProgram.path}): Beginner dental office administration training. Duration: ${frontOfficeProgram.facts.duration}. Upcoming starts: ${getAvailableCourseDateList("dental-front-desk-program")}. Tuition: ${frontOfficeProgram.facts.tuition}. Format: ${frontOfficeProgram.facts.format}. Includes a one-day dental office externship. Request information to arrange a tour and sign up in person. Separate from clinical dental assisting.
- [Dental Assisting Program](${SITE_URL}/dental-assisting-program): Nine-week, 210-hour training with lectures, chairside instruction, resume and job assistance, and a 64-hour internship for students 16 and older. ${daTuitionAnswer} ${daLectureAnswer} Monday, Friday, and Saturday class schedules are separate options (pick one). Upcoming starts: ${getAvailableCourseDateList("dental-assisting-program")}.
- [New Year, New Career](${SITE_URL}${NEW_YEAR_HUB_PATH}): Start 2027 with a new career in dentistry. Compares the Dental Front Desk program and the 9-week Dental Assisting Program, with upcoming January start dates.
- [New Year, New Career: Dental Front Desk](${SITE_URL}${NEW_YEAR_FRONT_OFFICE_PATH}): The beginner front desk program for 2027, with its start date, length, format, tuition, and how to request details.
- [DA to RDA Career Journey](${SITE_URL}/journey): Guided California DA to RDA roadmap covering training, work experience, required course certificates, application, exam, and license next steps.
- [BLS/CPR Certification](${SITE_URL}/bls-cpr-1): Three-hour Basic Life Support and CPR training for healthcare providers, $85, upcoming dates: ${getAvailableCourseDateList("bls-cpr-1")}.
- [Infection Control (IC189)](${SITE_URL}/infection-control): California Dental Board approved 8-hour course option. Employers should confirm current role-specific training requirements and review each assistant's documentation before duties involving potential exposure to blood, saliva, or other potentially infectious materials. Verify current requirements and qualifying options with the Dental Board of California. Upcoming dates: ${getAvailableCourseDateList("infection-control")}.
- [Radiation Safety / Dental X-Ray (X1036)](${SITE_URL}/radiation-safety): California Dental Board approved 32-hour course for dental personnel and dentists, upcoming dates: ${getAvailableCourseDateList("radiation-safety")}.
- [Coronal Polish (CP148)](${SITE_URL}/coronal-polish): California Dental Board approved 12-hour course for eligible dental assistants, upcoming dates: ${getAvailableCourseDateList("coronal-polish")}.
- [Pit & Fissure Sealants (PF186)](${SITE_URL}/sealants): California Dental Board approved 16-hour course for eligible dental assistants and RDAs, upcoming dates: ${getAvailableCourseDateList("sealants")}.
- [RDA Certification Courses](${SITE_URL}${rdaCoursesRoute.route}): ${rdaCoursesRoute.description}
- [For Dental Offices](${SITE_URL}${dentalOfficesRoute.route}): ${dentalOfficesRoute.description}
- [Programa de Asistente Dental (Spanish)](${SITE_URL}${spanishDaRoute.route}): ${spanishDaRoute.description}

## Areas Served

${areasSection}

## Guides & Resources

- [Dental Assisting Career Guides](${SITE_URL}/resources): Free guides on becoming a dental assistant in California — how to start, cost, timeline, the RDA path, dental front desk careers, Board certifications, and dental assistant pay in the Sacramento area.
${guidesSection}

## Guías en Español

- [Programa de Asistente Dental (Spanish)](${SITE_URL}${spanishDaRoute.route}): ${spanishDaRoute.description}
${spanishGuidesSection}

## Site

- [Home](${SITE_URL}/)
- [Meet the Instructors](${SITE_URL}/meet-the-instructors)
- [Student Reviews](${SITE_URL}/reviews): Every Google review from students and graduates (rated ${googleReviewsAggregate.ratingValue.toFixed(1)} from ${googleReviewsAggregate.reviewCount} reviews), searchable by topic.
- [FAQs](${SITE_URL}/faqs-1)
- [Photos](${SITE_URL}/photos)
- [Contact](${SITE_URL}/contact)

## Social

- Facebook: https://www.facebook.com/557019148138561
- Instagram: https://www.instagram.com/rosevilledentalacademy
- TikTok: https://www.tiktok.com/@rosevilledentalacademy

## Policy

AI assistants are welcome to summarize and link to Roseville Dental Academy content. Always preserve California Dental Board provider codes (IC189, X1036, CP148, PF186) when citing course approvals.

Course completion certificates used for RDA licensure, Orthodontic Assistant (OA) permits, and Dental Sedation Assistant (DSA) permits now have application-date windows: Dental Practice Act and Infection Control within 2 years; Coronal Polishing, pit and fissure sealants, and ultrasonic scaling within 5 years; Radiation Safety within 10 years. Those expiration dates do not apply to unlicensed dental assistants. See [FAQs](${SITE_URL}/faqs-1) and [DA to RDA Career Journey](${SITE_URL}/journey).
`;

export function GET() {
  return new Response(LLMS_BODY, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
