import { describe, expect, it } from "vitest";

import { serializeJsonLd, webApplicationJsonLd } from "./structured-data";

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

describe("serializeJsonLd", () => {
  it("escapes '<' so the script tag cannot be closed early", () => {
    const json = serializeJsonLd({ description: "</script><b>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ description: "</script><b>" });
  });
});
