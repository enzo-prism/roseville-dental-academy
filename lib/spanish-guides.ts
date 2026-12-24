import {
  CANCELLATION_POLICY_SUMMARY,
  CLINICAL_OUTSIDE_SITE_REQUIREMENT,
} from "@/lib/academy-policies";
import { daProgramFacts } from "@/lib/da-program-facts";
import { buildSeoLandingRoute, type SeoFaq } from "@/lib/local-seo-pages";
import type { LiveRoute } from "@/lib/live-route-data";
import { siteContact } from "@/lib/site-data";

// Spanish (neutral Latin American) informational guides under /es/[slug].
// Honesty rules (matching docs/seo.md): do not claim classes or staff are in
// Spanish — direct readers to confirm language details with admissions.

export type SpanishGuideSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type SpanishGuide = {
  slug: string;
  englishPath: string;
  title: string;
  h1: string;
  description: string;
  eyebrow: string;
  intro: string;
  datePublished: string;
  dateModified: string;
  keyTakeaways: string[];
  sections: SpanishGuideSection[];
  faqs: SeoFaq[];
  relatedLinks: { href: string; label: string; description: string }[];
  sources: { label: string; href: string }[];
};

export const SPANISH_BASE_PATH = "/es";

export function spanishGuidePath(slug: string): string {
  return `${SPANISH_BASE_PATH}/${slug}`;
}

export const spanishGuides: SpanishGuide[] = [
  {
    slug: "como-ser-asistente-dental-en-california",
    englishPath: "/resources/how-to-become-a-dental-assistant-in-california",
    title: "Cómo Ser Asistente Dental en California | Roseville Dental Academy",
    h1: "Cómo ser asistente dental en California",
    description:
      "Guía paso a paso para comenzar como asistente dental en California: requisitos, cursos aprobados, diferencia entre DA y RDA y opciones en Roseville.",
    eyebrow: "Guía profesional en español",
    intro:
      "California regula de forma detallada las funciones de los asistentes dentales. Conocer la diferencia entre un asistente dental sin licencia (DA), un Asistente Dental Registrado (RDA) y los certificados requeridos le ayuda a elegir la capacitación adecuada en el área de Sacramento y Roseville.",
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    keyTakeaways: [
      "Puede comenzar en un puesto inicial de asistente dental sin tener todavía licencia RDA, cumpliendo con los requisitos vigentes de Control de Infecciones y Ley de Práctica Dental.",
      `El Programa de Asistente Dental de Roseville Dental Academy dura ${daProgramFacts.weeks} semanas (${daProgramFacts.hours} horas), incluye una pasantía de ${daProgramFacts.internshipHours} horas y cuesta ${daProgramFacts.tuitionLabel}.`,
      "La licencia RDA se tramita por separado ante la Junta Dental de California (Dental Board of California) y exige educación o experiencia calificada más exámenes estatales.",
    ],
    sections: [
      {
        id: "que-hace-un-asistente-dental",
        heading: "Qué hace un asistente dental",
        paragraphs: [
          "Los asistentes dentales apoyan el trabajo clínico diario del consultorio: preparan el área de tratamiento, asisten al dentista junto al sillón, esterilizan instrumental, toman radiografías dentales (una vez certificados) y ayudan a que cada paciente se sienta cómodo.",
          "En California, las tareas permitidas dependen de su estatus. Un asistente dental sin licencia realiza funciones básicas de apoyo, mientras que un RDA con licencia puede efectuar procedimientos adicionales autorizados por el estado.",
        ],
      },
      {
        id: "pasos-para-empezar",
        heading: "Pasos típicos para comenzar en California",
        paragraphs: [
          "Aunque existen varias rutas, la mayoría de los estudiantes nuevos en el área de Sacramento y Roseville siguen una secuencia similar:",
        ],
        bullets: [
          "Completar una capacitación práctica en asistencia dental para aprender terminología, preparación del sillón y flujo clínico.",
          "Confirmar y completar la capacitación requerida de Control de Infecciones y el curso de 2 horas de la Ley de Práctica Dental de California (Dental Practice Act).",
          "Obtener certificación BLS/RCP para proveedores de salud (AHA o Cruz Roja Americana), requerida por la mayoría de los consultorios.",
          "Tomar el curso aprobado de Seguridad Radiológica (Rayos X dentales, 32 horas) para operar equipos de radiografía.",
          "Trabajar en un consultorio dental para acumular experiencia clínica y, cuando califique, completar los cursos adicionales y solicitar la licencia RDA.",
        ],
      },
      {
        id: "programa-en-roseville",
        heading: "Cómo encaja el programa de 9 semanas en Roseville",
        paragraphs: [
          `Roseville Dental Academy ofrece un programa práctico de ${daProgramFacts.weeks} semanas y ${daProgramFacts.hours} horas (con 1 día de clase por semana — lunes, viernes o sábado — más 1 día asignado de pasantía) por ${daProgramFacts.tuitionLabel}. No requiere experiencia previa; la edad mínima es de ${daProgramFacts.minimumAge} años.`,
          "El formulario de inscripción enumera los cursos de certificados individuales (Control de Infecciones IC189, Seguridad Radiológica X1036 y BLS/RCP) por separado. Pida a admisiones el desglose completo y confirme el idioma de las clases antes de inscribirse.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Necesito una licencia estatal para empezar a trabajar como asistente dental?",
        answer:
          "No necesita una licencia RDA para iniciar en un puesto de nivel inicial como asistente dental sin licencia, pero sí debe cumplir con los requisitos vigentes de Control de Infecciones y Ley de Práctica Dental antes de realizar deberes clínicos. Verifique siempre las reglas actuales con la Junta Dental de California.",
      },
      {
        question: "¿Cuánto tiempo toma la capacitación en Roseville Dental Academy?",
        answer: `El Programa de Asistente Dental dura ${daProgramFacts.weeks} semanas y suma ${daProgramFacts.hours} horas en total, incluida una pasantía de ${daProgramFacts.internshipHours} horas en un consultorio dental.`,
      },
      {
        question: "¿Las clases se imparten en español?",
        answer: `Esta guía es informativa en español. Confirme directamente con admisiones los detalles del idioma de las clases llamando al ${siteContact.phone} o por WhatsApp.`,
      },
    ],
    relatedLinks: [
      {
        href: "/es/programa-de-asistente-dental",
        label: "Programa de Asistente Dental (9 semanas)",
        description: "Resumen en español del programa, horarios, costo y formulario de contacto.",
      },
      {
        href: "/es/certificacion-rayos-x-dental-california",
        label: "Certificación de Rayos X Dental en California",
        description: "Requisitos y detalles del curso aprobado de Seguridad Radiológica (X1036).",
      },
      {
        href: "/es/cuanto-gana-un-asistente-dental-en-sacramento",
        label: "Cuánto gana un asistente dental en Sacramento",
        description: "Cómo cambian los ingresos con certificaciones y la licencia RDA.",
      },
    ],
    sources: [
      {
        label: "Dental Board of California: cómo obtener la licencia RDA",
        href: "https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml",
      },
      {
        label: "Formulario de inscripción de Roseville Dental Academy (PDF)",
        href: "/assets/forms/dap-registration-form.pdf",
      },
    ],
  },
  {
    slug: "certificacion-rayos-x-dental-california",
    englishPath: "/resources/how-to-get-dental-xray-certified-california",
    title: "Certificación de Rayos X Dental en California | Roseville (X1036)",
    h1: "Cómo obtener la certificación de rayos X dental en California",
    description:
      "Requisitos del curso aprobado de Seguridad Radiológica de 32 horas (proveedor X1036) en Roseville, CA: costo ($695), prerrequisitos y práctica clínica.",
    eyebrow: "Seguridad Radiológica · X1036",
    intro:
      "En California, para operar equipos de radiografía dental en un consultorio es necesario completar un curso de Seguridad Radiológica aprobado por la Junta Dental de California. Roseville Dental Academy figura en la lista pública estatal como proveedor aprobado X1036.",
    datePublished: "2026-12-07",
    dateModified: "2026-12-07",
    keyTakeaways: [
      "El curso de Seguridad Radiológica (proveedor X1036) dura 32 horas y tiene un costo de $695.",
      "Prerrequisitos: certificación BLS/RCP vigente (AHA o Cruz Roja Americana), certificación de Control de Infecciones de 8 horas y curso de la Ley de Práctica Dental. La academia requiere que las estudiantes no estén embarazadas al tomar el curso.",
      "La parte clínica se realiza en la sede clínica designada por la academia bajo supervisión de un dentista con licencia y no es transferible a otra ubicación.",
    ],
    sections: [
      {
        id: "requisitos-previos-rayos-x",
        heading: "Prerrequisitos antes de tomar el curso",
        paragraphs: [
          "Antes de inscribirse en Seguridad Radiológica (X1036), debe tener al día tres documentos clave y cumplir el requisito de seguridad de la academia:",
        ],
        bullets: [
          "Certificación BLS/RCP vigente emitida por la American Heart Association (AHA) o la American Red Cross (ARC).",
          "Certificado del curso de Control de Infecciones de 8 horas aprobado por la Junta Dental.",
          "Certificado del curso de 2 horas de la Ley de Práctica Dental de California (Dental Practice Act).",
          "La academia requiere que los estudiantes que tomen este curso no estén embarazados.",
        ],
      },
      {
        id: "formato-y-parte-clinica",
        heading: "Qué incluye el curso de 32 horas (X1036)",
        paragraphs: [
          "El programa combina teoría sobre seguridad radiológica, laboratorio en maniquí e imagenología digital con práctica clínica en pacientes reales supervisada por un dentista con licencia.",
          `Los estudiantes aportan sus propios pacientes calificados para la etapa clínica. ${CLINICAL_OUTSIDE_SITE_REQUIREMENT}`,
        ],
      },
      {
        id: "costo-y-vigencia",
        heading: "Costo y vigencia para solicitudes RDA",
        paragraphs: [
          `El curso individual de Seguridad Radiológica cuesta $695. ${CANCELLATION_POLICY_SUMMARY}`,
          "Si más adelante solicita una licencia RDA o un permiso estatal (OA/DSA), el aviso de julio de 2025 de la Junta Dental establece una ventana de 10 años para los certificados de Seguridad Radiológica contados hacia atrás desde la fecha de solicitud. Esa fecha de vencimiento no aplica a asistentes dentales sin licencia.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Cuánto cuesta el curso de rayos X dental en Roseville?",
        answer: `El curso aprobado de 32 horas de Seguridad Radiológica (X1036) cuesta $695 en Roseville Dental Academy. ${CANCELLATION_POLICY_SUMMARY}`,
      },
      {
        question: "¿Tengo que llevar mis propios pacientes para la parte clínica?",
        answer:
          "Sí. Después de la parte teórica y de laboratorio, los estudiantes programan su entrenamiento clínico en la sede designada por la academia, aportan pacientes calificados y practican bajo supervisión de un dentista con licencia. Confirme los requisitos de pacientes con admisiones antes de elegir fecha.",
      },
      {
        question: "¿El curso de rayos X se dicta en español?",
        answer: `Esta página es un resumen informativo en español. Llame a admisiones al ${siteContact.phone} o escriba por WhatsApp para confirmar el idioma del curso y las próximas fechas disponibles.`,
      },
    ],
    relatedLinks: [
      {
        href: "/radiation-safety",
        label: "Radiation Safety / X-Ray Course (X1036 — English)",
        description: "Página oficial del curso con próximas fechas y verificación de proveedor.",
      },
      {
        href: "/es/programa-de-asistente-dental",
        label: "Programa de Asistente Dental (9 semanas)",
        description: "Capacitación inicial completa en asistencia dental en Roseville.",
      },
      {
        href: "/es/como-ser-asistente-dental-en-california",
        label: "Cómo ser asistente dental en California",
        description: "Ruta completa desde el nivel inicial hasta la licencia RDA.",
      },
    ],
    sources: [
      {
        label: "Dental Board of California: lista de cursos aprobados de Seguridad Radiológica (PDF)",
        href: "https://www.dbc.ca.gov/applicants/course_rs.pdf",
      },
      {
        label: "Dental Board of California: aviso sobre vigencia de certificados (julio 2025, PDF)",
        href: "https://www.dbc.ca.gov/formspubs/20250701_rda.pdf",
      },
    ],
  },
  {
    slug: "cuanto-gana-un-asistente-dental-en-sacramento",
    englishPath: "/resources/dental-assistant-salary-sacramento",
    title: "Cuánto Gana un Asistente Dental en Sacramento | Guía California",
    h1: "Cuánto gana un asistente dental en el área de Sacramento",
    description:
      "Panorama salarial para asistentes dentales y RDA en Sacramento y Roseville, CA, y qué certificaciones ayudan a mejorar el potencial de ingresos.",
    eyebrow: "Salarios en Sacramento y Placer",
    intro:
      "Los ingresos de un asistente dental en el área metropolitana de Sacramento y Roseville dependen del nivel de experiencia, las certificaciones clínicas aprobadas por el estado y si el profesional cuenta con la licencia de Asistente Dental Registrado (RDA).",
    datePublished: "2026-12-07",
    dateModified: "2026-12-22",
    keyTakeaways: [
      "Los puestos iniciales suelen pagar menos al comienzo mientras gana experiencia clínica, y aumentan conforme suma certificación de Rayos X (X1036), Coronal Polish (CP148) y Selladores (PF186).",
      "Obtener la licencia RDA amplía las funciones permitidas por la Junta Dental de California y suele abrir acceso a salarios más altos en consultorios generales y de especialidad.",
      "La mediana en Sacramento-Roseville-Folsom es de $28.16 por hora, y la mitad central gana entre $23.04 y $30.45 (BLS, mayo de 2025). Incluye todos los niveles de experiencia y a los RDA, así que no es un salario inicial garantizado.",
    ],
    sections: [
      {
        id: "factores-que-mueven-el-salario",
        heading: "Qué factores influyen más en el pago en Sacramento y Roseville",
        paragraphs: [
          "En los condados de Sacramento y Placer, la compensación de un asistente dental varía según el tipo de consultorio (odontología general, ortodoncia, cirugía oral o pediátrica), las horas trabajadas y las certificaciones vigentes.",
          "Los consultorios suelen valorar especialmente a quienes ya pueden tomar radiografías dentales y están avanzando hacia sus requisitos de licencia RDA.",
        ],
        bullets: [
          "Nivel inicial sin experiencia: entrada rápida al campo tras completar formación práctica y pasantía.",
          "Certificación de Rayos X (X1036) y Control de Infecciones (IC189): habilidades prácticas solicitadas en la mayoría de las entrevistas locales.",
          "Licencia RDA + Coronal Polish (CP148) + Selladores (PF186): mayor alcance clínico y mejor posición para negociar salario.",
        ],
      },
      {
        id: "siguiente-paso-local",
        heading: "Cómo prepararse sin años de estudio",
        paragraphs: [
          `El Programa de Asistente Dental de Roseville Dental Academy toma ${daProgramFacts.weeks} semanas (${daProgramFacts.hours} horas con una pasantía de ${daProgramFacts.internshipHours} horas) por ${daProgramFacts.tuitionLabel}. Además, quienes ya trabajan en un consultorio pueden tomar los cursos individuales aprobados por la Junta Dental conforme los necesiten.`,
          "La academia ofrece apoyo con currículum y acceso a la bolsa de empleo privada para estudiantes y graduados, donde consultorios locales publican vacantes. Completar el programa no garantiza empleo ni un salario específico.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Un RDA gana más que un asistente dental sin licencia en California?",
        answer:
          "En general sí, porque la licencia RDA emitida por la Junta Dental de California autoriza funciones clínicas adicionales. El salario exacto depende de cada empleador, especialidad y experiencia.",
      },
      {
        question: "¿Qué certificados ayudan más al buscar trabajo en Sacramento y Roseville?",
        answer:
          "Además de la capacitación clínica y pasantía, los consultorios suelen pedir BLS/RCP vigente, capacitación de Control de Infecciones conforme a la normativa actual y certificación de Seguridad Radiológica (Rayos X).",
      },
      {
        question: "¿Cómo puedo pedir información sobre las próximas fechas?",
        answer: `Puede completar el formulario en esta página, llamar al ${siteContact.phone} o escribir por WhatsApp para confirmar fechas, requisitos y el idioma de las clases.`,
      },
    ],
    relatedLinks: [
      {
        href: "/es/programa-de-asistente-dental",
        label: "Programa de Asistente Dental (9 semanas)",
        description: "Conozca horarios, duración y costo del programa en Roseville.",
      },
      {
        href: "/es/como-ser-asistente-dental-en-california",
        label: "Cómo ser asistente dental en California",
        description: "Paso a paso de los requisitos estatales y cursos aprobados.",
      },
      {
        href: "/resources/dental-assistant-salary-sacramento",
        label: "Dental Assistant Salary in Sacramento (English Guide)",
        description: "Versión en inglés con enlaces a recursos oficiales de BLS.",
      },
    ],
    sources: [
      {
        label: "O*NET OnLine: salarios de asistentes dentales en California (BLS, mayo de 2025)",
        href: "https://www.onetonline.org/link/localwages/31-9091.00?st=CA",
      },
      {
        label: "U.S. Bureau of Labor Statistics: Dental Assistants Occupational Outlook",
        href: "https://www.bls.gov/ooh/healthcare/dental-assistants.htm",
      },
      {
        label: "Dental Board of California: RDA Application & Duties",
        href: "https://www.dbc.ca.gov/applicants/become_licensed_rda.shtml",
      },
    ],
  },
];

const spanishGuidesBySlug = new Map(spanishGuides.map((guide) => [guide.slug, guide]));

export function getSpanishGuide(slug: string): SpanishGuide | undefined {
  return spanishGuidesBySlug.get(slug);
}

export function getSpanishGuideSlugs(): string[] {
  return spanishGuides.map((guide) => guide.slug);
}

export function spanishRouteForGuide(guide: SpanishGuide): LiveRoute {
  return buildSeoLandingRoute(
    spanishGuidePath(guide.slug),
    `es-${guide.slug}`,
    guide.title,
    guide.description,
  );
}

export function getSpanishGuideSitemapRoutes(): LiveRoute[] {
  return spanishGuides.map(spanishRouteForGuide);
}
