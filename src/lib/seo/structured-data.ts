/**
 * schema.org structured data for the home page (JSON-LD): a free web
 * application in the page language, in the "utilities" category.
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
 * schema.org WebSite (home page only), so that search engines show the
 * site name: the full name, and the domain name as an alternate.
 */
export function webSiteJsonLd({
  name,
  alternateName,
  url,
  language,
}: {
  name: string;
  alternateName: string;
  url: string;
  language: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    alternateName,
    url,
    inLanguage: language,
  };
}

/** A question and its answer, as plain text (no markup). */
export interface FaqEntry {
  question: string;
  answer: string;
}

/**
 * schema.org FAQPage for a FAQ section. The questions and answers must be
 * the same as the visible ones on the page.
 */
export function faqPageJsonLd(entries: FaqEntry[], language: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: language,
    mainEntity: entries.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/**
 * Serialises JSON-LD for a <script> tag. "<" is escaped so that no text
 * (e.g. a translated description) can close the script element early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
