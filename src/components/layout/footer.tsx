import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("Footer");

  return (
    <footer className="border-t print:hidden">
      <div className="mx-auto max-w-5xl space-y-1 px-4 py-6 text-sm text-muted-foreground">
        <p>{t("tagline")}</p>
        <p>{t("status")}</p>
      </div>
    </footer>
  );
}
