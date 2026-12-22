import Link from "next/link";
import { Languages, Phone } from "lucide-react";

import { LiveSignupSection } from "@/components/site/live-signup-section";
import {
  SeoBody,
  SeoCallout,
  SeoCheckList,
  SeoFaqList,
  SeoHero,
  SeoLinkList,
  SeoPageMain,
  SeoSection,
} from "@/components/site/seo-landing-parts";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { PHONE_HREF } from "@/lib/da-program-facts";
import { SPANISH_DA_PATH } from "@/lib/seo-landing-pages";
import { spanishGuidePath, type SpanishGuide } from "@/lib/spanish-guides";
import { siteContact, whatsAppUrl } from "@/lib/site-data";

export function spanishGuideBreadcrumbs(guide: SpanishGuide) {
  return [
    { name: "Inicio", path: "/" },
    { name: "Programa de Asistente Dental", path: SPANISH_DA_PATH },
    { name: guide.h1, path: spanishGuidePath(guide.slug) },
  ];
}

export function SpanishGuidePage({ guide }: { guide: SpanishGuide }) {
  const path = spanishGuidePath(guide.slug);

  return (
    <SeoPageMain lang="es" routeId={`es-${guide.slug}`}>
      <SeoHero
        breadcrumbLabel="Ruta de navegación"
        breadcrumbs={spanishGuideBreadcrumbs(guide)}
        eyebrow={guide.eyebrow}
        intro={<p>{guide.intro}</p>}
        title={guide.h1}
      >
        <Button asChild variant="secondary">
          <a data-rda-lead-source="phone" href={PHONE_HREF}>
            <Phone aria-hidden="true" className="size-4" />
            Llame al {siteContact.phone}
          </a>
        </Button>
        <Button asChild data-rda-lead-source="whatsapp" data-rda-whatsapp="true" variant="whatsapp">
          <a href={whatsAppUrl} rel="noreferrer" target="_blank">
            <WhatsAppIcon />
            <span>Escríbanos por WhatsApp</span>
          </a>
        </Button>
      </SeoHero>

      <SeoBody>
        <SeoCallout className="flex items-start gap-3">
          <Languages aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
          <p className="text-base leading-7 text-foreground">
            Esta guía informativa está escrita en español. Confirme con admisiones los detalles del
            idioma de las clases.{" "}
            <Link
              className="text-primary underline underline-offset-4 hover:no-underline"
              href={guide.englishPath}
              hrefLang="en-US"
              lang="en"
            >
              Read this guide in English
            </Link>
            .
          </p>
        </SeoCallout>

        <SeoSection heading="Puntos clave" id="es-puntos-clave">
          <SeoCheckList items={guide.keyTakeaways} />
        </SeoSection>

        {guide.sections.map((section) => (
          <SeoSection
            heading={section.heading}
            id={section.id}
            intro={section.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            key={section.id}
          >
            {section.bullets?.length ? <SeoCheckList items={section.bullets} /> : null}
          </SeoSection>
        ))}

        <SeoFaqList
          faqs={guide.faqs}
          heading="Preguntas frecuentes"
          id={`es-faq-${guide.slug}`}
        />

        <SeoSection heading="Guías y páginas relacionadas" id="es-relacionadas">
          <SeoLinkList links={guide.relatedLinks} />
        </SeoSection>

        {guide.sources.length > 0 ? (
          <SeoSection heading="Fuentes oficiales" id="es-fuentes">
            <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              {guide.sources.map((source) => (
                <li key={source.href}>
                  {source.href.startsWith("http") ? (
                    <a
                      className="text-primary underline underline-offset-4 hover:no-underline"
                      href={source.href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {source.label}
                    </a>
                  ) : (
                    <a className="text-primary underline underline-offset-4 hover:no-underline" href={source.href}>
                      {source.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </SeoSection>
        ) : null}
      </SeoBody>

      <LiveSignupSection compact pagePath={path} sourceLabel={guide.title} />
    </SeoPageMain>
  );
}
