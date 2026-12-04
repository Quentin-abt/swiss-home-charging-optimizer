import { describe, expect, it } from "vitest";

import { siteUrl } from "../site";
import { pageMetadata } from "./page-metadata";

describe("pageMetadata", () => {
  it("sets the title, description, canonical URL and full share card", () => {
    expect(
      pageMetadata({
        path: "/fr/simulator",
        siteName: "Site",
        title: "Simulateur",
        description: "D",
      }),
    ).toEqual({
      title: "Simulateur",
      description: "D",
      alternates: { canonical: "/fr/simulator" },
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
      path: "/fr",
      siteName: "Site",
      description: "D",
    });
    expect(metadata.title).toBeUndefined();
    expect(metadata.alternates).toEqual({ canonical: "/fr" });
  });

  it("asks search engines not to index a page", () => {
    expect(
      pageMetadata({
        path: "/fr/results",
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
