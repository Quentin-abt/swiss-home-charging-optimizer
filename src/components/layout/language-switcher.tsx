"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, type MouseEvent } from "react";

import { LOCALE_SETTINGS } from "@/i18n/locales";
import { usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * FR / DE / EN links to the same page in another language. They keep the
 * query (the results and the prefilled letter live in it) and the anchor.
 * Plain links with a full page load: every text of the page changes, and
 * the proxy stores the chosen language in its cookie on that request.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("Layout");
  return (
    <nav aria-label={t("languageSwitcher")} className={className}>
      {/* useSearchParams needs a Suspense boundary on static pages; the
          fallback links keep the page but not the query. */}
      <Suspense fallback={<LanguageLinks query="" />}>
        <LanguageLinksWithQuery />
      </Suspense>
    </nav>
  );
}

function LanguageLinksWithQuery() {
  const query = useSearchParams().toString();
  return <LanguageLinks query={query ? `?${query}` : ""} />;
}

function LanguageLinks({ query }: { query: string }) {
  const current = useLocale();
  // Path without the locale prefix ("/simulator"; "/" for home).
  const pathname = usePathname();
  const path = pathname === "/" ? "" : pathname;

  // The anchor (#donnees…) is only known in the browser, at click time.
  const keepAnchor = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.hash = window.location.hash;
  };

  return (
    <ul className="flex items-center">
      {routing.locales.map((locale) => {
        const { label, name, tag } = LOCALE_SETTINGS[locale];
        const isCurrent = locale === current;
        return (
          <li key={locale}>
            <a
              href={`/${locale}${path}${query}`}
              hrefLang={tag}
              lang={tag}
              aria-current={isCurrent ? "true" : undefined}
              onClick={keepAnchor}
              className={cn(
                "flex h-11 min-w-10 items-center justify-center rounded-md px-1.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
                isCurrent &&
                  "font-semibold text-primary underline decoration-2 underline-offset-[6px]",
              )}
            >
              <span aria-hidden>{label}</span>
              <span className="sr-only">{name}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
