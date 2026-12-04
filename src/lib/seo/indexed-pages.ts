/**
 * Pages listed in the sitemap, per locale. The results page is left out on
 * purpose: it only makes sense with URL parameters and is noindex.
 */
export const INDEXED_PATHS = ["", "/simulator", "/my-rights", "/methodology"];

/** Absolute URLs of the indexed pages for the given locales. */
export function indexedUrls(
  baseUrl: string,
  locales: readonly string[],
): string[] {
  return locales.flatMap((locale) =>
    INDEXED_PATHS.map((path) => `${baseUrl}/${locale}${path}`),
  );
}
