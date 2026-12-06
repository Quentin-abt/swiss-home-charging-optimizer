import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { PageIntro } from "@/components/layout/page-intro";
import { SimulatorForm } from "@/components/simulator/simulator-form";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { Container } from "@/components/layout/container";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/simulator">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "SimulatorPage",
  });
  const tSite = await getTranslations({
    locale: locale as Locale,
    namespace: "Metadata",
  });
  return pageMetadata({
    locale: locale as Locale,
    path: "/simulator",
    siteName: tSite("title"),
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default function SimulatorPage({
  params,
}: PageProps<"/[locale]/simulator">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("SimulatorPage");

  return (
    <Container className="py-10 sm:py-14 print:p-0">
      <>
        <PageIntro title={t("title")} description={t("description")} />
        <SimulatorForm />
      </>
    </Container>
  );
}
