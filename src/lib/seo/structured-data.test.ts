import { describe, expect, it } from "vitest";

import {
  faqPageJsonLd,
  serializeJsonLd,
  webApplicationJsonLd,
  webSiteJsonLd,
} from "./structured-data";

describe("webApplicationJsonLd", () => {
  it("describes a free French web application in the utilities category", () => {
    expect(
      webApplicationJsonLd({
        name: "Site",
        description: "D",
        url: "https://example.ch/fr",
        language: "fr",
      }),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Site",
      description: "D",
      url: "https://example.ch/fr",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      inLanguage: "fr",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "CHF" },
    });
  });
});

describe("webSiteJsonLd", () => {
  it("gives the site name and its alternate name", () => {
    expect(
      webSiteJsonLd({
        name: "Swiss Home Charging Optimizer",
        alternateName: "HomeCharging.ch",
        url: "https://www.homecharging.ch",
        language: "de-CH",
      }),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Swiss Home Charging Optimizer",
      alternateName: "HomeCharging.ch",
      url: "https://www.homecharging.ch",
      inLanguage: "de-CH",
    });
  });
});

describe("faqPageJsonLd", () => {
  it("lists each question with its accepted answer", () => {
    expect(
      faqPageJsonLd(
        [
          { question: "Q1?", answer: "A1." },
          { question: "Q2?", answer: "A2." },
        ],
        "fr-CH",
      ),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "fr-CH",
      mainEntity: [
        {
          "@type": "Question",
          name: "Q1?",
          acceptedAnswer: { "@type": "Answer", text: "A1." },
        },
        {
          "@type": "Question",
          name: "Q2?",
          acceptedAnswer: { "@type": "Answer", text: "A2." },
        },
      ],
    });
  });
});

describe("serializeJsonLd", () => {
  it("escapes '<' so the script tag cannot be closed early", () => {
    const json = serializeJsonLd({ description: "</script><b>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ description: "</script><b>" });
  });
});
