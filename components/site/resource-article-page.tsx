import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
} from "lucide-react";

import { CertificateExpirationNotice } from "@/components/site/certificate-expiration-notice";
import { academyCourses } from "@/lib/academy-catalog";
import { getNextAvailableCourseDate } from "@/lib/course-schedule";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SITE_NAME } from "@/lib/site-metadata";
import {
  getResourceArticle,
  RESOURCES_BASE_PATH,
  resourceArticlePath,
  type ResourceArticle,
  type ResourceTable,
} from "@/lib/resource-articles";

function sectionParagraphs(paragraphs: string[]) {
  return paragraphs.map((paragraph, index) => (
    <p className="text-base leading-7 text-muted-foreground" key={index}>
      {paragraph}
    </p>
  ));
}

const updatedDateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

function ArticleTable({ id, table }: { id: string; table: ResourceTable }) {
  const wide = table.columns.length > 3;

  return (
    <div className="space-y-3">
      <div
        aria-labelledby={`${id}-caption`}
        className="overflow-x-auto rounded-xl border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        role="region"
        tabIndex={0}
      >
        <table className={`w-full border-collapse text-left text-sm leading-6 ${wide ? "min-w-2xl" : ""}`}>
          <caption className="px-4 pt-4 pb-3 text-left font-semibold text-foreground" id={`${id}-caption`}>
            {table.caption}
          </caption>
          <thead className="border-y border-border bg-muted/40 text-foreground">
            <tr>
              {table.columns.map((column, index) =>
                column ? (
                  <th className="px-4 py-3 align-bottom font-semibold" key={index} scope="col">
                    {column}
                  </th>
                ) : (
                  <td className="px-4 py-3" key={index} />
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border tabular-nums">
            {table.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th className="px-4 py-3 align-top font-semibold text-foreground" key={index} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td className="px-4 py-3 align-top text-muted-foreground" key={index}>
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note ? <p className="text-sm leading-6 text-muted-foreground">{table.note}</p> : null}
    </div>
  );
}

export function ResourceArticlePage({ article }: { article: ResourceArticle }) {
  const relatedArticles = article.relatedSlugs
    .map((slug) => getResourceArticle(slug))
    .filter((entry): entry is ResourceArticle => Boolean(entry));

  return (
    <main
      className="overflow-x-clip bg-background"
      data-rda-resource-article={article.slug}
      data-rda-route={`resources-${article.slug}`}
      id="rda-main-content"
    >
      <section className="ac-ink-hero relative isolate overflow-hidden bg-primary text-primary-foreground">
        <Image
          alt={article.heroImage.alt}
          className="absolute inset-0 -z-20 size-full object-cover opacity-25"
          fill
          priority
          sizes="100vw"
          src={article.heroImage.src}
        />
        <div className="absolute inset-0 -z-10 bg-primary/80" />
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-primary-foreground/80">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <Link className="hover:underline" href="/">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link className="hover:underline" href={RESOURCES_BASE_PATH}>
                  Resources
                </Link>
              </li>
            </ol>
          </nav>
          <Badge
            className="h-auto max-w-full whitespace-normal bg-primary-foreground px-3 py-1 text-left leading-5 text-primary"
            variant="secondary"
          >
            {article.category}
          </Badge>
          <h1 className="mt-4 font-heading text-3xl font-semibold leading-tight sm:text-4xl md:text-5xl">
            {article.h1}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-primary-foreground/90 sm:text-lg">
            {article.intro}
          </p>
          <p className="mt-6 inline-flex items-center gap-2 text-sm text-primary-foreground/80">
            <Clock aria-hidden="true" className="size-4" />
            <span>
              {article.readMinutes} min read · Updated{" "}
              <time dateTime={article.dateModified}>{updatedDateFormat.format(new Date(article.dateModified))}</time>
            </span>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-12 px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <aside className="rounded-xl border border-border bg-muted/40 p-6 sm:p-7">
          <h2 className="font-heading text-lg font-semibold text-foreground">Key takeaways</h2>
          <ul className="mt-4 space-y-3">
            {article.keyTakeaways.map((takeaway, index) => (
              <li className="flex gap-3 text-base leading-7 text-foreground" key={index}>
                <CheckCircle2 aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </aside>
        <nav aria-label="Training related to this guide" className="rounded-xl border border-border bg-card p-6">
          <p className="font-semibold text-foreground">Explore your next step in Roseville</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
            {article.relatedCourses.slice(0, 3).map((course) => (
              <Link className="text-sm font-semibold text-primary underline underline-offset-4" href={course.href} key={course.href}>{course.label}</Link>
            ))}
          </div>
        </nav>

        {article.sections.map((section) => (
          <section aria-labelledby={`${section.id}-heading`} className="space-y-4" id={section.id} key={section.id}>
            <h2
              className="font-heading text-2xl font-semibold leading-tight text-foreground sm:text-3xl"
              id={`${section.id}-heading`}
            >
              {section.heading}
            </h2>
            {sectionParagraphs(section.paragraphs)}
            {section.steps ? (
              <ol className="list-decimal space-y-2 pl-5 text-base leading-7 text-muted-foreground marker:font-semibold marker:text-primary">
                {section.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            ) : null}
            {section.table ? <ArticleTable id={section.id} table={section.table} /> : null}
            {section.bullets ? (
              <ul className="list-disc space-y-2 pl-5 text-base leading-7 text-muted-foreground marker:text-primary">
                {section.bullets.map((bullet, index) => (
                  <li key={index}>{bullet}</li>
                ))}
              </ul>
            ) : null}
            {section.links ? (
              <p className="flex flex-wrap gap-x-5 gap-y-3">
                {section.links.map((link) => (
                  <Link
                    className="text-sm font-semibold text-primary underline underline-offset-4"
                    href={link.href}
                    key={link.href}
                  >
                    {link.label}
                  </Link>
                ))}
              </p>
            ) : null}
          </section>
        ))}

        {article.sources?.length ? (
          <section aria-labelledby="resource-sources-heading" className="space-y-4">
            <h2 className="font-heading text-2xl font-semibold text-foreground" id="resource-sources-heading">
              Official sources
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Sources checked on <time dateTime={article.dateModified}>{updatedDateFormat.format(new Date(article.dateModified))}</time>. Check the current official pages before enrolling or applying.
            </p>
            <ul className="list-disc space-y-3 pl-5 text-base leading-7 marker:text-primary">
              {article.sources.map((source) => (
                <li key={source.href}>
                  <a className="text-primary underline underline-offset-4 hover:no-underline" href={source.href}>
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {article.showCertificateExpiration ? <CertificateExpirationNotice /> : null}

        <section aria-labelledby="resource-faq-heading" className="space-y-4">
          <h2
            className="font-heading text-2xl font-semibold leading-tight text-foreground sm:text-3xl"
            id="resource-faq-heading"
          >
            Frequently asked questions
          </h2>
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {article.faqs.map((faq, index) => (
              <details className="group bg-card px-5 py-4" key={index}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground [&::-webkit-details-marker]:hidden">
                  <span>{faq.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 text-base leading-7 text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="resource-courses-heading" className="space-y-5">
          <h2
            className="font-heading text-2xl font-semibold leading-tight text-foreground sm:text-3xl"
            id="resource-courses-heading"
          >
            Courses and classes to get you started
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {article.relatedCourses.map((course) => {
              const catalog = academyCourses.find((entry) => entry.href === course.href);
              const nextDate = catalog ? getNextAvailableCourseDate(catalog.id) : undefined;
              return (
              <Card className="flex flex-col border-border bg-card" key={course.href}>
                <CardHeader>
                  <CardTitle className="font-heading text-lg">{course.label}</CardTitle>
                  <CardDescription className="leading-6">{course.blurb}</CardDescription>
                  {catalog ? <p className="text-sm font-semibold text-foreground">{catalog.price} · {catalog.duration}</p> : null}
                  {catalog ? <p className="text-sm text-muted-foreground">Next open start: {nextDate ?? "Ask admissions"}. Admissions confirms availability.</p> : null}
                </CardHeader>
                <CardContent className="mt-auto">
                  <Button asChild variant="outline">
                    <Link href={course.href}>
                      View course
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
              );
            })}
          </div>
        </section>

        <section className="ac-ink-hero rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-8 sm:py-10">
          <div className="flex flex-col gap-5">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-primary-foreground/80">
                <GraduationCap aria-hidden="true" className="size-4" />
                {SITE_NAME}
              </p>
              <h2 className="font-heading text-2xl font-semibold leading-tight sm:text-3xl">
                Ready to start your dental assisting career?
              </h2>
              <p className="max-w-2xl text-base leading-7 text-primary-foreground/90">
                Train hands-on in Roseville with a 9-week program that includes chairside practice,
                an internship, and resume and job assistance. Ask admissions about the next class
                date.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="secondary">
                <Link href="/dental-assisting-program">
                  Explore the 9-week program
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                variant="outline"
              >
                <Link href="/dental-assisting-program#quick-sign-up">
                  <ArrowRight aria-hidden="true" className="size-4" />
                  Ask about the next start date
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {relatedArticles.length > 0 ? (
          <section aria-labelledby="resource-related-heading" className="space-y-5">
            <h2
              className="font-heading text-2xl font-semibold leading-tight text-foreground sm:text-3xl"
              id="resource-related-heading"
            >
              Keep reading
            </h2>
            <ul className="space-y-3">
              {relatedArticles.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    className="group flex items-start gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/40"
                    href={resourceArticlePath(entry.slug)}
                  >
                    <ArrowRight
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
                    />
                    <span>
                      <span className="block font-medium text-foreground">{entry.h1}</span>
                      <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                        {entry.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="border-t border-border pt-6 text-sm leading-6 text-muted-foreground">
          This guide is general information, not legal or licensing advice. Dental assisting
          requirements in California can change — always verify current rules, required courses, and
          timelines with the{" "}
          <a
            className="text-primary underline underline-offset-4 hover:no-underline"
            href="https://www.dbc.ca.gov/"
            rel="noopener noreferrer nofollow"
            target="_blank"
          >
            Dental Board of California
          </a>
          .
        </p>
      </div>
    </main>
  );
}
