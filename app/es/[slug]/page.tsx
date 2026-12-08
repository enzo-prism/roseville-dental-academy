import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LiveShell } from "@/components/site/live-shell";
import { SpanishGuidePage, spanishGuideBreadcrumbs } from "@/components/site/spanish-guide-page";
import {
  BreadcrumbStructuredData,
  FaqListStructuredData,
  SpanishGuideStructuredData,
} from "@/components/site/structured-data";
import { buildPageMetadata } from "@/lib/site-metadata";
import {
  getSpanishGuide,
  getSpanishGuideSlugs,
  spanishGuidePath,
  spanishRouteForGuide,
} from "@/lib/spanish-guides";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getSpanishGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getSpanishGuide(slug);

  if (!guide) {
    return buildPageMetadata({
      title: "404 Not Found | Roseville Dental Academy",
      description: "The page you are looking for was not found.",
      noindex: true,
      omitCanonical: true,
    });
  }

  return buildPageMetadata({
    route: spanishRouteForGuide(guide),
    type: "article",
    locale: "es_US",
  });
}

export default async function SpanishGuideRoutePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getSpanishGuide(slug);

  if (!guide) {
    notFound();
  }

  const route = spanishRouteForGuide(guide);
  const path = spanishGuidePath(guide.slug);

  return (
    <LiveShell route={route}>
      <SpanishGuideStructuredData guide={guide} path={path} />
      <BreadcrumbStructuredData items={spanishGuideBreadcrumbs(guide)} />
      <FaqListStructuredData faqs={guide.faqs} id={`rda-ld-es-faq-${guide.slug}`} />
      <SpanishGuidePage guide={guide} />
    </LiveShell>
  );
}
