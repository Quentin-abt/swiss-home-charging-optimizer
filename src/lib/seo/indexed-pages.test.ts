import { describe, expect, it } from "vitest";

import { routing } from "../../i18n/routing";

import { INDEXED_PATHS, sitemapEntries } from "./indexed-pages";

describe("sitemapEntries", () => {
  const entries = sitemapEntries("https://example.ch");

  it("lists the public pages of every locale, without the results page", () => {
    expect(entries.map((e) => e.url)).toEqual(
      routing.locales.flatMap((locale) =>
        INDEXED_PATHS.map((path) => `https://example.ch/${locale}${path}`),
      ),
    );
    expect(entries.some((e) => e.url.includes("results"))).toBe(false);
  });

  it("gives each page its absolute URL in every language", () => {
    const simulator = entries.find(
      (e) => e.url === `https://example.ch/${routing.defaultLocale}/simulator`,
    );
    expect(simulator?.alternates.languages["x-default"]).toBe(
      `https://example.ch/${routing.defaultLocale}/simulator`,
    );
    expect(Object.keys(simulator?.alternates.languages ?? {})).toHaveLength(
      routing.locales.length + 1,
    );
  });
});
