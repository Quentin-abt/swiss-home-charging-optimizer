import { routing } from "./routing";

/** A supported UI language ("fr", "de", "en"). */
export type AppLocale = (typeof routing.locales)[number];

export interface LocaleSettings {
  /** Short label of the language switcher ("FR"). */
  label: string;
  /** Name of the language in itself ("Français"), for screen readers. */
  name: string;
  /**
   * BCP 47 tag of the pages, used for <html lang> and hreflang alike
   * ("fr-CH"). English has no Swiss variant of its own: "en".
   */
  tag: string;
  /** Open Graph locale of the share cards ("fr_CH"). */
  openGraphLocale: string;
}

/**
 * Per-language settings, in one place. Typed with every locale of
 * routing.ts as key: adding a locale there (e.g. "it" with messages/it.json)
 * makes TypeScript ask for its entry here.
 */
export const LOCALE_SETTINGS: Record<AppLocale, LocaleSettings> = {
  fr: {
    label: "FR",
    name: "Français",
    tag: "fr-CH",
    openGraphLocale: "fr_CH",
  },
  de: {
    label: "DE",
    name: "Deutsch",
    tag: "de-CH",
    openGraphLocale: "de_CH",
  },
  en: {
    label: "EN",
    name: "English",
    tag: "en",
    openGraphLocale: "en_GB",
  },
};
