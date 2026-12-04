/**
 * schema.org structured data for the home page (JSON-LD): a free web
 * application in French, in the "utilities" category.
 */
export function webApplicationJsonLd({
  name,
  description,
  url,
  language,
}: {
  name: string;
  description: string;
  url: string;
  language: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    inLanguage: language,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "CHF" },
  };
}

/**
 * Serialises JSON-LD for a <script> tag. "<" is escaped so that no text
 * (e.g. a translated description) can close the script element early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
