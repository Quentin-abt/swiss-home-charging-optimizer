import type { Metadata } from "next";

import { type AppLocale, LOCALE_SETTINGS } from "../../i18n/locales";
import { routing } from "../../i18n/routing";

/**
 * URL of a page in every language, keyed by hreflang ("fr-CH": "/fr/simulator"),
 * plus x-default (the default locale) for visitors of any other language.
 * `path` is the page path without the locale ("" for home, "/simulator").
 */
export function languageAlternates(path: string): Record<string, string> {
  const alternates: Record<string, string> = {};
  for (const locale of routing.locales) {
    alternates[LOCALE_SETTINGS[locale].tag] = `/${locale}${path}`;
  }
  alternates["x-default"] = `/${routing.defaultLocale}${path}`;
  return alternates;
}

/**
 * Metadata of one page: title, description, canonical URL, the same page in
 * the other languages (hreflang) and share card. `path` is the page path
 * without the locale ("" for home, "/simulator"); URLs are resolved against
 * `metadataBase` (set in the locale layout).
 *
 * Next.js merges metadata key by key, not deeply: a page's `openGraph` or
 * `twitter` object replaces the layout's. So every page sets the complete
 * share fields here (site name, locale, type, large Twitter card).
 */
export function pageMetadata({
  locale,
  path,
  siteName,
  title,
  description,
  noIndex = false,
}: {
  locale: AppLocale;
  path: string;
  siteName: string;
  /**
   * Full page title, used as is (no "Page · Site" template), so that every
   * title of the search results reads the same way. Open Graph and Twitter
   * reuse it.
   */
  title: string;
  description: string;
  noIndex?: boolean;
}): Metadata {
  const url = `/${locale}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      locale: LOCALE_SETTINGS[locale].openGraphLocale,
      siteName,
      title,
      description,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}
