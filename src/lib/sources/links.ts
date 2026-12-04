/**
 * Links to official sources in the language of the page, when the source
 * exists in that language.
 */

/**
 * Fedlex (classified compilation of federal law): the act in the page
 * language, at the given article. Fedlex publishes the acts in German,
 * French and Italian, and in English for the main ones (e.g. Civil Code,
 * Code of Obligations); only such acts are linked in English.
 */
export function fedlexUrl(
  eli: string,
  article: string,
  language: string,
): string {
  return `https://www.fedlex.admin.ch/eli/${eli}/${language}#${article}`;
}

/**
 * admin.ch press release in the page language if it was published in it,
 * else in German (the labels then say so).
 */
export function adminChNewsUrl(
  id: string,
  languages: readonly string[],
  language: string,
): string {
  const shown = languages.includes(language) ? language : "de";
  return `https://www.admin.ch/${shown}/newnsb/${id}`;
}
