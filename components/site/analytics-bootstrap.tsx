import { getMetaPixelBootstrapCode, getMetaPixelId } from "@/lib/meta-pixel-config";

import { getAdsId, getMeasurementId } from "@/lib/ga-config";

export function AnalyticsBootstrap() {
  const measurementId = getMeasurementId();
  const adsId = getAdsId();
  const pixelId = getMetaPixelId();

  // Page fields belong on the landing page_view event, never on `config`: gtag
  // keeps config fields for the whole visit, so every later in-site page view,
  // scroll and engagement hit would be filed under the landing page. GA4's
  // history measurement sends the later page views with the real address.
  return (
    <>
      {measurementId ? (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} />
          <script
            id="rda-google-analytics"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                window.gtag = window.gtag || function(){dataLayer.push(arguments);};
                window.gtag('js', new Date());
                window.gtag('config', '${measurementId}', { send_page_view: false });
                window.gtag('event', 'page_view', {
                  page_location: window.location.origin + window.location.pathname + window.location.search,
                  send_to: '${measurementId}'
                });
                window.gtag('config', '${adsId}');
              `,
            }}
          />
        </>
      ) : null}
      {pixelId ? (
        <script
          id="rda-meta-pixel"
          dangerouslySetInnerHTML={{ __html: getMetaPixelBootstrapCode(pixelId) }}
        />
      ) : null}
    </>
  );
}
