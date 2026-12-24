import Link from "next/link";
import { daLectureAnswer, daTuitionAnswer, getAcademyCourse } from "@/lib/academy-catalog";
import { localCities, localCityPath } from "@/lib/local-seo-pages";
import { siteContact } from "@/lib/site-data";
import { radiationSafetyPrerequisites, type LiveCourseId } from "@/lib/live-course-content";

export function CourseDecisionGuide({ courseId }: { courseId: LiveCourseId }) {
  if (courseId !== "dental-assisting-program" && courseId !== "radiation-safety") return null;
  const course = getAcademyCourse(courseId);
  if (!course) return null;
  const program = courseId === "dental-assisting-program";

  return (
    <article className="ac-course-section" data-rda-course-decision={courseId}>
      <div>
        <h2 className="ac-h3">{program ? "Choose the right training path" : "How do I get dental X-ray certified near Sacramento?"}</h2>
        <p className="ac-body">
          {program
            ? `This Roseville program costs ${course.price} for ${course.duration}. It combines coursework and chairside training with a 64-hour internship, plus resume and job-application support.`
            : `Complete the Radiation Safety course in Roseville. The course costs ${course.price} and includes ${course.duration} of classroom, laboratory and clinical training. The Dental Board of California lists Roseville Dental Academy as provider X1036.`}
        </p>
        <h3 className="ac-h3">{program ? "What does completing the program mean?" : "What do I need before class?"}</h3>
        <p className="ac-body">
          {program
            ? "The program prepares you for an entry-level dental assistant role. Completing this training does not itself issue a California Registered Dental Assistant license or qualify you as a dental hygienist. RDA applicants must meet the Board's current pathway and examination requirements."
            : radiationSafetyPrerequisites}
        </p>
        <h3 className="ac-h3">{program ? "What should I confirm before enrolling?" : "How do I arrange the clinical portion?"}</h3>
        <p className="ac-body">
          {program
            ? `${daTuitionAnswer} ${daLectureAnswer}`
            : "After the classroom and lab work, schedule your clinical training at the academy’s designated site. You provide patients and train under a licensed dentist. Confirm patient requirements and appointment details with admissions before choosing a class."}
        </p>
        <nav aria-label={program ? "Program guides and language options" : "Radiation Safety course resources"} className="flex flex-wrap gap-4">
          {program ? <>
            <Link className="ac-inline-link" href="/es/programa-de-asistente-dental" hrefLang="es">Información del programa en español</Link>
            <Link className="ac-inline-link" href="/resources/dental-assisting-school-cost-california">Tuition and cost questions</Link>
            <Link className="ac-inline-link" href="/resources/how-long-does-it-take-to-become-a-dental-assistant">Training and licensing timelines</Link>
            <Link className="ac-inline-link" href="/resources/dental-assistant-salary-sacramento">Dental assistant pay near Sacramento</Link>
            <Link className="ac-inline-link" href="/resources/how-to-get-rda-license-california">How to get an RDA license</Link>
          </> : <>
            <a className="ac-inline-link" href="#upcoming-classes">Check upcoming class dates</a>
            <a className="ac-inline-link" href="https://www.dbc.ca.gov/applicants/course_rs.pdf">Verify provider X1036 on the Board list</a>
            <Link className="ac-inline-link" href="/for-dental-offices">Training for your dental office</Link>
          </>}
          <Link className="ac-inline-link" href="/rda-certification-courses">Individual certification courses</Link>
          <a className="ac-inline-link" href="https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml">Current California RDA requirements</a>
          <a className="ac-inline-link" href={`tel:${siteContact.phone.replace(/\D/g, "")}`}>Ask admissions: {siteContact.phone}</a>
        </nav>
        {program ? (
          <nav aria-label="Commute details by city" className="flex flex-wrap gap-4">
            <span className="ac-body">Drive times to class:</span>
            {localCities.map((city) => (
              <Link className="ac-inline-link" href={localCityPath(city.slug)} key={city.slug}>
                {city.name}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </article>
  );
}
