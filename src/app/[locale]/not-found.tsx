import { useTranslations } from "next-intl";

import { PageIntro } from "@/components/layout/page-intro";
import { Link } from "@/i18n/navigation";

// Rendered inside app/[locale]/layout.tsx, so header and footer stay visible.
export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <>
      <PageIntro title={t("title")} description={t("description")} />
      <Link
        href="/"
        className="mt-6 inline-block rounded-md underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {t("backHome")}
      </Link>
    </>
  );
}
