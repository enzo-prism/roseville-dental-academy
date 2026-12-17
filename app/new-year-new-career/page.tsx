import type { Metadata } from "next";

import { LiveShell } from "@/components/site/live-shell";
import { NewYearHubPage } from "@/components/site/new-year-campaign-pages";
import {
  BreadcrumbStructuredData,
  FaqListStructuredData,
} from "@/components/site/structured-data";
import { NEW_YEAR_HUB_PATH, getNewYearHubFaqs, newYearHubRoute } from "@/lib/new-year-campaign";
import { buildPageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = buildPageMetadata({ route: newYearHubRoute });

export default function NewYearNewCareerRoutePage() {
  return (
    <LiveShell route={newYearHubRoute}>
      <BreadcrumbStructuredData
        items={[
          { name: "Home", path: "/" },
          { name: "New Year, New Career", path: NEW_YEAR_HUB_PATH },
        ]}
      />
      <FaqListStructuredData faqs={getNewYearHubFaqs()} id="rda-ld-faq-new-year-new-career" />
      <NewYearHubPage />
    </LiveShell>
  );
}
