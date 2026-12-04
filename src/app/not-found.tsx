import { getTranslations } from "next-intl/server";

import { LOCALE_SETTINGS } from "@/i18n/locales";
import { routing } from "@/i18n/routing";

import { sourceSans } from "./fonts";
import "./globals.css";

// Fallback for URLs that never reach app/[locale] (e.g. a missing file such
// as /foo.txt, which the proxy skips). Rendered in the default locale.
export default async function GlobalNotFound() {
  const locale = routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "NotFound" });

  return (
    <html lang={LOCALE_SETTINGS[locale].tag} className={sourceSans.variable}>
      <body>
        <main className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="mt-2">{t("description")}</p>
          <a className="mt-6 inline-block underline" href={`/${locale}`}>
            {t("backHome")}
          </a>
        </main>
      </body>
    </html>
  );
}
