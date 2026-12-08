import type { Metadata } from "next";
import "@/app/front-office.css";
import { FrontOfficePage } from "@/components/academy/pages/front-office-page";
import { LiveShell } from "@/components/site/live-shell";
import {
  BreadcrumbStructuredData,
  CourseStructuredData,
  FaqListStructuredData,
} from "@/components/site/structured-data";
import { frontOfficeProgram, frontOfficeRoute } from "@/lib/front-office-program";
import { buildPageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = buildPageMetadata({ route: frontOfficeRoute });

export default function DentalFrontDeskRoute() {
  return (
    <LiveShell route={frontOfficeRoute}>
      <CourseStructuredData path={frontOfficeRoute.route} />
      <FaqListStructuredData
        faqs={frontOfficeProgram.faqs}
        id="rda-ld-faq-dental-front-desk-program"
      />
      <BreadcrumbStructuredData
        items={[
          { name: "Home", path: "/" },
          { name: "Dental Front Desk", path: frontOfficeRoute.route },
        ]}
      />
      <FrontOfficePage />
    </LiveShell>
  );
}
