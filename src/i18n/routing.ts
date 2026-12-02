import { defineRouting } from "next-intl/routing";

// Single source of truth for supported languages.
// To add German later: add "de" here and create messages/de.json.
export const routing = defineRouting({
  locales: ["fr"],
  defaultLocale: "fr",
});
