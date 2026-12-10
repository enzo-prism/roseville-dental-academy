export function getMeasurementId() {
  return process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "G-LKJFEYVM1Q";
}

export function getAdsId() {
  return process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || "AW-1012019828";
}

export const GOOGLE_ADS_LEAD_CONVERSION_LABEL = "ihz-CPW9xJQdEPTkyOID";

export function getAdsLeadSendTo() {
  return `${getAdsId()}/${GOOGLE_ADS_LEAD_CONVERSION_LABEL}`;
}
