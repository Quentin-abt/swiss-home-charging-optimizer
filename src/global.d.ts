import type messages from "../messages/fr.json";
import type { routing } from "./i18n/routing";

// Makes next-intl type-safe: unknown message keys or locales become
// TypeScript errors. French is the reference catalogue.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
