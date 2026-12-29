import type { Metadata } from "next";

import { LiveShell } from "@/components/site/live-shell";
import { NewYearFrontOfficePage } from "@/components/site/new-year-campaign-pages";
import {
  BreadcrumbStructuredData,
  FaqListStructuredData,
} from "@/components/site/structured-data";
import {
  NEW_YEAR_FRONT_OFFICE_PATH,
  NEW_YEAR_HUB_PATH,
  getNewYearFrontOfficeFaqs,
  getNewYearFrontOfficeRoute,
} from "@/lib/new-year-campaign";
import { buildPageMetadata } from "@/lib/site-metadata";

export function generateMetadata(): Metadata {
  return buildPageMetadata({ route: getNewYearFrontOfficeRoute() });
}

export default function NewYearFrontOfficeRoutePage() {
  return (
    <LiveShell route={getNewYearFrontOfficeRoute()}>
      <BreadcrumbStructuredData
        items={[
          { name: "Home", path: "/" },
          { name: "New Year, New Career", path: NEW_YEAR_HUB_PATH },
          { name: "Dental Front Desk", path: NEW_YEAR_FRONT_OFFICE_PATH },
        ]}
      />
      <FaqListStructuredData faqs={getNewYearFrontOfficeFaqs()} id="rda-ld-faq-new-year-front-office" />
      <NewYearFrontOfficePage />
    </LiveShell>
  );
}
