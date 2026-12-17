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
  newYearFrontOfficeFaqs,
  newYearFrontOfficeRoute,
} from "@/lib/new-year-campaign";
import { buildPageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = buildPageMetadata({ route: newYearFrontOfficeRoute });

export default function NewYearFrontOfficeRoutePage() {
  return (
    <LiveShell route={newYearFrontOfficeRoute}>
      <BreadcrumbStructuredData
        items={[
          { name: "Home", path: "/" },
          { name: "New Year, New Career", path: NEW_YEAR_HUB_PATH },
          { name: "Dental Front Desk", path: NEW_YEAR_FRONT_OFFICE_PATH },
        ]}
      />
      <FaqListStructuredData faqs={newYearFrontOfficeFaqs} id="rda-ld-faq-new-year-front-office" />
      <NewYearFrontOfficePage />
    </LiveShell>
  );
}
