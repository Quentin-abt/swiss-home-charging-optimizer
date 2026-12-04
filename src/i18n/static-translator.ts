import { createTranslator, hasLocale } from "next-intl";

import { routing } from "./routing";

/**
 * Translator for code that runs at build time without an HTTP request
 * (e.g. generated share images), where next-intl's getTranslations cannot
 * read the request. Loads the messages of the locale directly, and falls
 * back to the default locale when the locale is missing or unknown (Next.js
 * may call image metadata functions without route parameters at build).
 */
export async function getStaticTranslator(locale: string | undefined) {
  const resolved = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const messages = (await import(`../../messages/${resolved}.json`)).default;
  return createTranslator({ locale: resolved, messages });
}
