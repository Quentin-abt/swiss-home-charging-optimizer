/**
 * Pages listed in the sitemap, per locale. The results page is left out on
 * purpose: it only makes sense with URL parameters and is noindex.
 */
export const INDEXED_PATHS = ["", "/simulator", "/my-rights", "/methodology"];

import { routing } from "../../i18n/routing";

import { languageAlternates } from "./page-metadata";

/** A sitemap entry: the page in one language and its other languages. */
export interface SitemapEntry {
  url: string;
  alternates: { languages: Record<string, string> };
}

/**
 * Sitemap entries of the indexed pages: one per page and locale, each
 * listing the page in every language (hreflang, absolute URLs).
 */
export function sitemapEntries(baseUrl: string): SitemapEntry[] {
  return routing.locales.flatMap((locale) =>
    INDEXED_PATHS.map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates(path)).map(([tag, url]) => [
            tag,
            `${baseUrl}${url}`,
          ]),
        ),
      },
    })),
  );
}
