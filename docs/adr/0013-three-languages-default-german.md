# 0013. French, German and English, German by default

- **Status:** Accepted (2026-12-04)
- **Context:** The site was French only. Most people in Switzerland speak German, and English helps residents who speak neither French nor German. Italian is planned for January 2027. Links shared between people must keep their language, and a visitor who picks a language should keep it.
- **Decision:**
  - Locales `fr`, `de`, `en` (switcher order), routes `/fr`, `/de`, `/en`. `/` follows the browser's `Accept-Language` and falls back to `/de`, also the `x-default` of the hreflang tags.
  - A language chosen on the site is stored for one year in next-intl's `NEXT_LOCALE` cookie, which wins over `Accept-Language` afterwards. It is the site's only cookie (stated on the methodology page). Opening a page in another language, through the switcher or a shared link, also updates it.
  - Per-language settings (switcher label, language name, BCP 47 tag for `<html lang>` and hreflang: `fr-CH`, `de-CH`, `en`; Open Graph locale) live in `src/i18n/locales.ts`, typed by the routing locales. The pages set their hreflang tags themselves (metadata and sitemap); next-intl's own `Link` header is turned off, as it uses other tags.
  - Numbers use the Swiss locale of each language with the same apostrophe as thousands separator. What users type is read by field type, the same in every language: whole-number fields read a comma as a thousands separator, decimal fields read a comma or a dot as decimal separator.
  - Methodology anchors (`#donnees`, `#hypotheses`…) stay the same in every language.
- **Consequences:** Three catalogues to keep in sync; `src/i18n/messages.test.ts` checks every file in `messages/` against `fr.json` (keys, empty texts, variables and tags, no ß in German). Adding Italian: add `"it"` to `src/i18n/routing.ts`, create `messages/it.json` and complete `LOCALE_SETTINGS`; TypeScript and the test point to anything missing. Sources linked per language (Fedlex in the page language; federal press releases in German when they have no version in the page language). Anchors are in French on the German and English pages.
