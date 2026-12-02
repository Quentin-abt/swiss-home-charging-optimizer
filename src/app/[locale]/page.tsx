import { type Locale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";

import { PageIntro } from "@/components/layout/page-intro";

// Home page: uses the default site title from the layout metadata.
export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("HomePage");

  return <PageIntro title={t("title")} description={t("description")} />;
}
