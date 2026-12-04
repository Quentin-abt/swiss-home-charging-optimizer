import { PlugZapIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { REPORT_ERROR_URL, REPOSITORY_URL } from "@/lib/site";

const linkClass = "underline-offset-4 hover:underline";

export function Footer() {
  const t = useTranslations("Footer");
  const tLayout = useTranslations("Layout");

  return (
    <footer className="mt-16 border-t bg-muted print:hidden">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 text-sm sm:grid-cols-[2fr_1fr] sm:px-6">
        <div className="space-y-2">
          <p className="flex items-center gap-2 font-semibold">
            <PlugZapIcon aria-hidden className="size-4 text-primary" />
            {tLayout("brand")}
          </p>
          <p className="max-w-prose text-muted-foreground">{t("tagline")}</p>
          <p className="text-muted-foreground">{t("status")}</p>
        </div>
        <nav aria-label={t("linksLabel")}>
          <ul className="space-y-2">
            <li>
              <Link href="/methodology" className={linkClass}>
                {t("methodology")}
              </Link>
            </li>
            <li>
              <a href={REPOSITORY_URL} className={linkClass} rel="noreferrer">
                {t("code")}
              </a>
            </li>
            <li>
              <a href={REPORT_ERROR_URL} className={linkClass} rel="noreferrer">
                {t("reportError")}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
