"use client";

import { getAnalyticsPageLocation, getAnalyticsPagePath } from "@/lib/analytics-page-url";

type GtagCommand =
  | ["config", string, Record<string, unknown>?]
  | ["event", string, Record<string, unknown>?]
  | ["js", Date]
  | ["set", string, unknown];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagCommand) => void;
  }
}

export function trackGaEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return false;
  }

  window.gtag("event", eventName, {
    page_location: getAnalyticsPageLocation(),
    page_path: getAnalyticsPagePath(),
    ...params,
  });

  return true;
}
