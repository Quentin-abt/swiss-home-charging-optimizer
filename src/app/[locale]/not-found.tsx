import { useTranslations } from "next-intl";

import { PageIntro } from "@/components/layout/page-intro";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/layout/container";

// Rendered inside app/[locale]/layout.tsx, so header and footer stay visible.
export default function NotFound() {
  const t = useTranslations("NotFound");

  return (
    <Container className="py-10 sm:py-14 print:p-0">
      <>
        <PageIntro title={t("title")} description={t("description")} />
        <Link
          href="/"
          className="mt-6 inline-block rounded-md underline underline-offset-4"
        >
          {t("backHome")}
        </Link>
      </>
    </Container>
  );
}
