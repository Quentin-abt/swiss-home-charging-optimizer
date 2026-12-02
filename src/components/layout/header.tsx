import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import { Navigation } from "./navigation";

export function Header() {
  const t = useTranslations("Layout");

  return (
    <header className="relative border-b print:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          aria-label={t("brandHomeLabel")}
          className="rounded-md font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t("brand")}
        </Link>
        <Navigation />
      </div>
    </header>
  );
}
