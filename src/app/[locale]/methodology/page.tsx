import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { PageIntro } from "@/components/layout/page-intro";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/methodology">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "MethodologyPage",
  });
  return { title: t("title") };
}

export default function MethodologyPage({
  params,
}: PageProps<"/[locale]/methodology">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("MethodologyPage");

  return <PageIntro title={t("title")} description={t("description")} />;
}
