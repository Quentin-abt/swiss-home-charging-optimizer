import { defineRouting } from "next-intl/routing";

/** One year, in seconds. */
const ONE_YEAR = 60 * 60 * 24 * 365;

// Single source of truth for supported languages (ADR 0013). To add one
// (e.g. Italian): add "it" here, create messages/it.json and complete
// LOCALE_SETTINGS in locales.ts; TypeScript and the messages test point to
// anything missing.
export const routing = defineRouting({
  // Order of the language switcher.
  locales: ["fr", "de", "en"],
  // German, the most spoken language in Switzerland: used when the
  // browser asks for none of the supported languages, and as x-default.
  defaultLocale: "de",
  // `/` follows the browser language (Accept-Language); a language chosen
  // on the site is remembered for a year in this cookie and wins after.
  localeCookie: { maxAge: ONE_YEAR },
  // The pages declare their languages themselves (hreflang in the page
  // metadata and the sitemap, with Swiss tags such as "de-CH"); the
  // proxy's own Link header would repeat them with other tags.
  alternateLinks: false,
});
