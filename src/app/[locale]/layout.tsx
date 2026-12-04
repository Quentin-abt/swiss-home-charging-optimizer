import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { SiteAnalytics } from "@/components/layout/analytics";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { LOCALE_SETTINGS } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";

import { sourceSans } from "../fonts";
import "../globals.css";

// Pre-render every page for every supported locale at build time.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "Metadata",
  });
  return {
    // Relative URLs (canonical, Open Graph) resolve against the site address.
    metadataBase: new URL(siteUrl()),
    // Pages set their own title; it is rendered as "Page · Site name".
    title: { default: t("title"), template: `%s · ${t("title")}` },
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Enables static rendering for next-intl in this request.
  setRequestLocale(locale);
  const t = await getTranslations("Layout");

  return (
    <html lang={LOCALE_SETTINGS[locale].tag} className={sourceSans.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <NextIntlClientProvider>
          {/* First focusable element: lets keyboard users skip the menu. */}
          <a
            href="#main-content"
            className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 print:hidden"
          >
            {t("skipToContent")}
          </a>
          <Header />
          <main
            id="main-content"
            tabIndex={-1}
            className="w-full flex-1 focus:outline-none"
          >
            {children}
          </main>
          <Footer />
          <SiteAnalytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
