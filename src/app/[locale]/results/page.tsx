import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense, use } from "react";

import { PageIntro } from "@/components/layout/page-intro";
import { ResultsView } from "@/components/results/results-view";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { Container } from "@/components/layout/container";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/results">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "ResultsPage",
  });
  const tSite = await getTranslations({
    locale: locale as Locale,
    namespace: "Metadata",
  });
  return pageMetadata({
    locale: locale as Locale,
    path: "/results",
    siteName: tSite("title"),
    // Not indexed: a plain "Results · Site" title for the browser tab.
    title: `${t("title")} · ${tSite("title")}`,
    description: t("metaDescription"),
    noIndex: true,
  });
}

export default function ResultsPage({
  params,
}: PageProps<"/[locale]/results">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("ResultsPage");
  const tResults = useTranslations("Results");

  return (
    <Container className="py-10 sm:py-14 print:p-0">
      <>
        <PageIntro title={t("title")} description={t("description")} />
        {/* The results are read from the URL in the browser: the page itself
          stays static, and Suspense shows a short message meanwhile. */}
        <Suspense
          // Reserves the screen height while the results are computed in the
          // browser, so the footer does not jump (layout shift).
          fallback={<p className="mt-8 min-h-svh">{tResults("loading")}</p>}
        >
          <ResultsView />
        </Suspense>
      </>
    </Container>
  );
}
