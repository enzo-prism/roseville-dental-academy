import { BadgeInfo } from "lucide-react";

import {
  CERTIFICATE_EXPIRATION_INTRO,
  CERTIFICATE_EXPIRATION_ITEMS,
  CERTIFICATE_EXPIRATION_LEAD,
  CERTIFICATE_EXPIRATION_NOTE,
  CERTIFICATE_EXPIRATION_TITLE,
} from "@/lib/certificate-expiration";
import { cn } from "@/lib/utils";

export function CertificateExpirationNotice({
  className,
  headingLevel = "h2",
}: {
  className?: string;
  headingLevel?: "h2" | "h3";
}) {
  const HeadingTag = headingLevel;

  return (
    <aside
      aria-labelledby="certificate-expiration-heading"
      className={cn(
        "ac-callout",
        className,
      )}
      data-rda-certificate-expiration="true"
    >
      <div className="grid gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card text-primary">
            <BadgeInfo aria-hidden="true" className="size-5" />
          </span>
          <HeadingTag
            className="font-heading text-xl font-semibold leading-tight text-foreground sm:text-2xl"
            id="certificate-expiration-heading"
          >
            {CERTIFICATE_EXPIRATION_TITLE}
          </HeadingTag>
        </div>
        <div className="min-w-0 max-w-3xl space-y-4">
          <p className="text-sm leading-6 text-foreground sm:text-base sm:leading-7">
            {CERTIFICATE_EXPIRATION_INTRO}
          </p>
          <p className="text-sm leading-6 text-foreground sm:text-base sm:leading-7">
            {CERTIFICATE_EXPIRATION_LEAD}
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-foreground marker:text-primary sm:text-base sm:leading-7">
            {CERTIFICATE_EXPIRATION_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="text-sm leading-6 text-foreground sm:text-base sm:leading-7">
            {CERTIFICATE_EXPIRATION_NOTE}
          </p>
        </div>
      </div>
    </aside>
  );
}
