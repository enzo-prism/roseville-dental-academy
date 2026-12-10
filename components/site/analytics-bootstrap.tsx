import { getMetaPixelBootstrapCode, getMetaPixelId } from "@/lib/meta-pixel-config";

import { getAdsId, getMeasurementId } from "@/lib/ga-config";

export function AnalyticsBootstrap() {
  const measurementId = getMeasurementId();
  const adsId = getAdsId();
  const pixelId = getMetaPixelId();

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
                window.gtag('config', '${measurementId}', {
                  page_location: window.location.origin + window.location.pathname + window.location.search,
                  page_path: window.location.pathname + window.location.search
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
