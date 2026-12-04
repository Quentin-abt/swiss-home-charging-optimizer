import { describe, expect, it } from "vitest";

import { LOCALE_SETTINGS } from "../../i18n/locales";
import { routing } from "../../i18n/routing";

import { siteUrl } from "../site";
import { languageAlternates, pageMetadata } from "./page-metadata";

describe("languageAlternates", () => {
  it("maps each locale's hreflang tag to the page, plus x-default", () => {
    const alternates = languageAlternates("/simulator");
    for (const locale of routing.locales) {
      expect(alternates[LOCALE_SETTINGS[locale].tag]).toBe(
        `/${locale}/simulator`,
      );
    }
    expect(alternates["x-default"]).toBe(`/${routing.defaultLocale}/simulator`);
  });
});

describe("pageMetadata", () => {
  it("sets the title, description, canonical URL and full share card", () => {
    expect(
      pageMetadata({
        locale: "fr",
        path: "/simulator",
        siteName: "Site",
        title: "Simulateur",
        description: "D",
      }),
    ).toEqual({
      title: "Simulateur",
      description: "D",
      alternates: {
        canonical: "/fr/simulator",
        languages: languageAlternates("/simulator"),
      },
      openGraph: {
        type: "website",
        locale: "fr_CH",
        siteName: "Site",
        title: "Simulateur",
        description: "D",
        url: "/fr/simulator",
      },
      twitter: {
        card: "summary_large_image",
        title: "Simulateur",
        description: "D",
      },
    });
  });

  it("keeps the site title when no page title is given (home)", () => {
    const metadata = pageMetadata({
      locale: "fr",
      path: "",
      siteName: "Site",
      description: "D",
    });
    expect(metadata.title).toBeUndefined();
    expect(metadata.alternates?.canonical).toBe("/fr");
  });

  it("asks search engines not to index a page", () => {
    expect(
      pageMetadata({
        locale: "fr",
        path: "/results",
        siteName: "Site",
        title: "R",
        description: "D",
        noIndex: true,
      }).robots,
    ).toEqual({ index: false, follow: true });
  });
});

describe("siteUrl", () => {
  it("prefers NEXT_PUBLIC_SITE_URL (future domain), without trailing slash", () => {
    expect(
      siteUrl({
        NEXT_PUBLIC_SITE_URL: "https://www.example.ch/",
        VERCEL_PROJECT_PRODUCTION_URL: "project.vercel.app",
      }),
    ).toBe("https://www.example.ch");
  });

  it("uses Vercel's production address, which has no protocol", () => {
    expect(
      siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "project.vercel.app" }),
    ).toBe("https://project.vercel.app");
  });

  it("falls back to localhost", () => {
    expect(siteUrl({})).toBe("http://localhost:3000");
  });
});
