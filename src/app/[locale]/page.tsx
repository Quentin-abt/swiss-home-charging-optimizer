import {
  ArrowRightIcon,
  FileTextIcon,
  type LucideIcon,
  MapPinIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { type ReactNode, use } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { TARIFFS_YEAR } from "@/lib/data/tariffs";
import { pageMetadata } from "@/lib/seo/page-metadata";
import {
  serializeJsonLd,
  webApplicationJsonLd,
} from "@/lib/seo/structured-data";
import { REPOSITORY_URL, siteUrl } from "@/lib/site";
import { Container } from "@/components/layout/container";

const FEATURES: { key: "prices" | "options" | "action"; icon: LucideIcon }[] = [
  { key: "prices", icon: MapPinIcon },
  { key: "options", icon: ScaleIcon },
  { key: "action", icon: FileTextIcon },
];

const linkClass = "font-medium text-primary underline underline-offset-4";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Metadata",
  });
  // The home page keeps the site title (no "Page · Site" template).
  return pageMetadata({
    path: `/${locale}`,
    siteName: t("title"),
    description: t("description"),
  });
}

// Home page.
export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("HomePage");
  const tSite = useTranslations("Metadata");
  const jsonLd = webApplicationJsonLd({
    name: tSite("title"),
    description: tSite("description"),
    url: `${siteUrl()}/${locale}`,
    language: locale,
  });

  return (
    <Container className="py-10 sm:py-14 print:p-0">
      <div className="space-y-16 sm:space-y-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
        <section className="max-w-3xl space-y-6 pt-2 sm:pt-6">
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
            {t("title")}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {t("description")}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
            <Link
              href="/simulator"
              className={buttonVariants({
                size: "lg",
                className: "h-12 px-6 text-base",
              })}
            >
              {t("cta")}
              <ArrowRightIcon aria-hidden />
            </Link>
            <Link href="/methodology" className={linkClass}>
              {t("secondaryCta")}
            </Link>
          </div>
        </section>

        <section aria-labelledby="features-title" className="space-y-6">
          <h2 id="features-title" className="text-xl font-semibold">
            {t("featuresTitle")}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3 sm:gap-6">
            {FEATURES.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="space-y-3 rounded-xl border bg-card p-5 sm:p-6"
              >
                <span
                  aria-hidden
                  className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary"
                >
                  <Icon className="size-5" />
                </span>
                <h3 className="text-lg font-semibold">
                  {t(`features.${key}.title`)}
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {t(`features.${key}.text`, { year: String(TARIFFS_YEAR) })}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex gap-3 rounded-xl bg-muted p-5 sm:p-6">
          <ShieldCheckIcon
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-primary"
          />
          <p className="leading-relaxed">
            {t.rich("trust", {
              method: (chunks: ReactNode) => (
                <Link href="/methodology" className={linkClass}>
                  {chunks}
                </Link>
              ),
              code: (chunks: ReactNode) => (
                <a href={REPOSITORY_URL} className={linkClass} rel="noreferrer">
                  {chunks}
                </a>
              ),
            })}
          </p>
        </section>
      </div>
    </Container>
  );
}
