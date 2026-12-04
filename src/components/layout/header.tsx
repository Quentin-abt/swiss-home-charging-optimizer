import { PlugZapIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import { LanguageSwitcher } from "./language-switcher";
import { Navigation } from "./navigation";

export function Header() {
  const t = useTranslations("Layout");

  return (
    <header className="relative border-b bg-background print:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label={t("brandHomeLabel")}
          className="flex items-center gap-2.5 rounded-md font-semibold"
        >
          <span
            aria-hidden
            className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground"
          >
            <PlugZapIcon className="size-5" />
          </span>
          <span className="leading-tight">{t("brand")}</span>
        </Link>
        {/* Same order on screen and for the keyboard: languages, then menu. */}
        <div className="flex items-center gap-1 md:gap-3">
          <LanguageSwitcher className="md:border-r md:pr-3" />
          <Navigation />
        </div>
      </div>
    </header>
  );
}
