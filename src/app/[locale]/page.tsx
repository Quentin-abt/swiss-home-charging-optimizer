import {
  ArrowRightIcon,
  FileTextIcon,
  type LucideIcon,
  MapPinIcon,
  MessageSquareTextIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { type ReactNode, use } from "react";

import tariffsData from "../../../data/tariffs-2027.json";

import { HeroIllustration } from "@/components/home/hero-illustration";
import { Container, PageSection } from "@/components/layout/container";
import { CallToActionBand } from "@/components/layout/cta-band";
import { FaqSection } from "@/components/layout/faq-section";
import { IconBadge } from "@/components/layout/icon-badge";
import { buttonVariants } from "@/components/ui/button";
import { LOCALE_SETTINGS } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { TARIFFS_YEAR } from "@/lib/data/tariffs";
import type { TariffsFile } from "@/lib/data/types";
import { HOME_FAQ_KEYS, homeFaqValues } from "@/lib/faq/home-faq";
import {
  formatDecimal,
  formatFrancs,
  formatPricePerKWh,
  positiveAfterRounding,
  roundToTen,
} from "@/lib/format/display";
import { buildWorkedExample } from "@/lib/methodology/worked-example";
import { pageMetadata } from "@/lib/seo/page-metadata";
import {
  faqPageJsonLd,
  serializeJsonLd,
  webApplicationJsonLd,
  webSiteJsonLd,
} from "@/lib/seo/structured-data";
import { REPOSITORY_URL, SITE_ALTERNATE_NAME, siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "HomePage",
  });
  const tSite = await getTranslations({
    locale: locale as Locale,
    namespace: "Metadata",
  });
  return pageMetadata({
    locale: locale as Locale,
    path: "",
    siteName: tSite("title"),
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

const STEPS: {
  key: "municipality" | "compare" | "act";
  icon: LucideIcon;
}[] = [
  { key: "municipality", icon: MapPinIcon },
  { key: "compare", icon: ScaleIcon },
  { key: "act", icon: MessageSquareTextIcon },
];

const FEATURES: { key: "prices" | "options" | "action"; icon: LucideIcon }[] = [
  { key: "prices", icon: MapPinIcon },
  { key: "options", icon: ScaleIcon },
  { key: "action", icon: FileTextIcon },
];

const linkClass = "font-medium text-primary underline underline-offset-4";
/** Rich-text tag: a key word or figure highlighted in the accent color. */
const highlight = (chunks: ReactNode) => (
  <span className="text-primary">{chunks}</span>
);

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("HomePage");
  const tSite = useTranslations("Metadata");
  const language = LOCALE_SETTINGS[locale as Locale].tag;

  // FAQ: every figure comes from the code (TCS test, ElCom tariffs); the
  // FAQPage JSON-LD repeats the visible questions and answers as plain text.
  const faqValues = homeFaqValues(tariffsData as TariffsFile, locale);
  const faqLinks = {
    noCharger: "/simulator",
    homeCharger: "/simulator",
    homeCost: "/simulator",
    rights: "/my-rights",
  } as const;
  const faqItems = HOME_FAQ_KEYS.map((key) => ({
    key,
    question: t(`faq.items.${key}.question`),
    answer: t.rich(`faq.items.${key}.answer`, {
      ...faqValues,
      link: (chunks: ReactNode) => (
        <Link href={faqLinks[key]} className={linkClass}>
          {chunks}
        </Link>
      ),
    }),
    plainAnswer: t.markup(`faq.items.${key}.answer`, {
      ...faqValues,
      link: (chunks: string) => chunks,
    }),
  }));

  const jsonLd = [
    webSiteJsonLd({
      name: tSite("title"),
      alternateName: SITE_ALTERNATE_NAME,
      url: siteUrl(),
      language,
    }),
    webApplicationJsonLd({
      name: tSite("title"),
      description: tSite("description"),
      url: `${siteUrl()}/${locale}`,
      language,
    }),
    faqPageJsonLd(
      faqItems.map(({ question, plainAnswer }) => ({
        question,
        answer: plainAnswer,
      })),
      language,
    ),
  ];

  // Example result: reference case A, computed by the engine.
  const example = buildWorkedExample();
  const exampleSavings = positiveAfterRounding(example.savings, roundToTen);
  const homeBarWidth = `${(example.homeAnnualCost / example.todayAnnualCost) * 100}%`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* Hero: the tenant's question, the main action and the illustration. */}
      <Container className="grid items-center gap-10 py-12 sm:py-16 md:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-6xl">
            {t.rich("title", { highlight })}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {t("description")}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
            <Link
              href="/simulator"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 px-6 text-base",
              )}
            >
              {t("cta")}
              <ArrowRightIcon aria-hidden />
            </Link>
            <Link href="/methodology" className={linkClass}>
              {t("secondaryCta")}
            </Link>
          </div>
        </div>
        <HeroIllustration className="mx-auto w-full max-w-md" />
      </Container>

      {/* How it works: three illustrated steps, linked by a line. */}
      <PageSection tone="tinted" aria-labelledby="how-title" className="reveal">
        <h2
          id="how-title"
          className="text-2xl font-bold tracking-tight sm:text-3xl"
        >
          {t("howItWorks.title")}
        </h2>
        <ol className="relative mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Connecting line: vertical on mobile, horizontal on desktop. */}
          <span
            aria-hidden
            className="absolute top-2 bottom-2 left-[1.6875rem] w-0.5 bg-badge md:top-7 md:right-[16%] md:bottom-auto md:left-[16%] md:h-0.5 md:w-auto"
          />
          {STEPS.map(({ key, icon }, index) => (
            <li
              key={key}
              className="relative flex gap-4 md:flex-col md:items-center md:text-center"
            >
              <IconBadge
                icon={icon}
                size="lg"
                className="ring-8 ring-surface-tint"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold tracking-wide text-primary uppercase">
                  {t("howItWorks.stepLabel", { number: index + 1 })}
                </p>
                <h3 className="text-lg font-semibold">
                  {t(`howItWorks.steps.${key}.title`)}
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {t(`howItWorks.steps.${key}.text`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </PageSection>

      {/* Example result (reference case A, computed by the engine). */}
      <PageSection aria-labelledby="example-title" className="reveal">
        <div className="grid items-center gap-8 md:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-3">
            <h2
              id="example-title"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {t("example.title")}
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              {t("example.description", {
                km: formatDecimal(example.inputs.kmPerYear, locale, 0),
                consumption: formatDecimal(
                  example.inputs.consumptionKWhPer100km,
                  locale,
                  1,
                ),
                price: formatPricePerKWh(
                  example.assumptions.prices.home,
                  locale,
                ),
              })}
            </p>
            <Link href="/simulator" className={linkClass}>
              {t("example.cta")}
            </Link>
          </div>
          <div className="card-lift space-y-5 rounded-2xl border bg-card p-6 sm:p-7">
            <span className="inline-block rounded-full bg-badge px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
              {t("example.badge")}
            </span>
            {/* Each row: label and amount, with its bar underneath. The bar
                sits inside the <dd> (a <dl> row may only hold <dt>/<dd>)
                and is placed across the whole row. */}
            <dl className="space-y-4">
              {[
                {
                  key: "today" as const,
                  cost: example.todayAnnualCost,
                  bar: "bg-chart-today",
                  width: "100%",
                },
                {
                  key: "home" as const,
                  cost: example.homeAnnualCost,
                  bar: "bg-chart-home",
                  width: homeBarWidth,
                },
              ].map((row) => (
                <div
                  key={row.key}
                  className="relative flex items-baseline justify-between gap-4 pb-[1.125rem]"
                >
                  <dt>{t(`example.${row.key}`)}</dt>
                  <dd className="font-semibold tabular-nums">
                    {t("example.perYear", {
                      amount: formatFrancs(row.cost, locale),
                    })}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute bottom-0 left-0 h-3 rounded-full",
                        row.bar,
                      )}
                      style={{ width: row.width }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            {exampleSavings !== null && (
              <p className="text-xl font-semibold tabular-nums">
                {t.rich("example.savings", {
                  amount: formatFrancs(exampleSavings, locale),
                  highlight,
                })}
              </p>
            )}
            <p className="text-sm text-muted-foreground">{t("example.note")}</p>
          </div>
        </div>
      </PageSection>

      {/* Strengths. */}
      <PageSection
        tone="tinted"
        aria-labelledby="features-title"
        className="reveal"
      >
        <h2
          id="features-title"
          className="text-2xl font-bold tracking-tight sm:text-3xl"
        >
          {t("featuresTitle")}
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-3 sm:gap-6">
          {FEATURES.map(({ key, icon }) => (
            <li
              key={key}
              className="card-lift space-y-3 rounded-2xl border bg-card p-6"
            >
              <IconBadge icon={icon} />
              <h3 className="text-lg font-semibold">
                {t(`features.${key}.title`)}
              </h3>
              <p className="leading-relaxed text-muted-foreground">
                {t(`features.${key}.text`, { year: String(TARIFFS_YEAR) })}
              </p>
            </li>
          ))}
        </ul>
      </PageSection>

      {/* Trust sentence. */}
      <PageSection className="reveal">
        <div className="flex gap-4 rounded-2xl border p-5 sm:p-6">
          <IconBadge icon={ShieldCheckIcon} />
          <p className="self-center leading-relaxed">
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
        </div>
      </PageSection>

      <FaqSection
        id="faq"
        tone="tinted"
        title={t("faq.title")}
        items={faqItems}
      />

      <CallToActionBand />
    </>
  );
}
