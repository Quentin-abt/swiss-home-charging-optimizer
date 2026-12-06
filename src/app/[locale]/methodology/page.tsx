import {
  BatteryChargingIcon,
  CalculatorIcon,
  CoinsIcon,
  DatabaseIcon,
  ListOrderedIcon,
  type LucideIcon,
  MapPinIcon,
  SlidersHorizontalIcon,
  ZapOffIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { type Locale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { type ReactNode, use } from "react";

import { CollapsibleCard } from "@/components/layout/collapsible-card";
import { Container, PageSection } from "@/components/layout/container";
import { IconBadge } from "@/components/layout/icon-badge";
import { OpenDetailsOnHash } from "@/components/layout/open-details-on-hash";
import { PageIntro } from "@/components/layout/page-intro";
import { TARIFFS_YEAR } from "@/lib/data/tariffs";
import {
  AC_EFFICIENCY,
  DC_EFFICIENCY,
  DEFAULT_CONSUMPTION_KWH_PER_100KM,
  DEFAULT_KM_PER_YEAR,
  DEFAULT_MONTHLY_SURCHARGE,
  DEFAULT_PUBLIC_AC_PRICE,
  DEFAULT_PUBLIC_DC_PRICE,
  DEFAULT_WORK_PRICE,
  FALLBACK_HOME_PRICE,
  FALLBACK_HOME_PRICE_EXCL_VAT,
  SMART_CHARGING_REDUCTION,
  VAT_RATE,
} from "@/lib/engine/constants";
import { WORK_SHARES } from "@/lib/form/charging-shares";
import {
  formatDecimal,
  formatFrancs,
  formatPricePerKWh,
  formatTwoDecimals,
} from "@/lib/format/display";
import { buildWorkedExample } from "@/lib/methodology/worked-example";
import { pageMetadata } from "@/lib/seo/page-metadata";

import { REPORT_ERROR_URL, REPOSITORY_URL, sources } from "./sources";

/** Rows of the assumptions table (keys of MethodologyPage.assumptions). */
type AssumptionKey =
  | "km"
  | "consumption"
  | "homePrice"
  | "fallback"
  | "vat"
  | "efficiencyAC"
  | "efficiencyDC"
  | "publicAC"
  | "publicDC"
  | "work"
  | "surcharge"
  | "reduction";

/** Date of the last content update of this page (shown at the bottom). */
const METHODOLOGY_UPDATED_AT = new Date(2026, 11, 2);

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/methodology">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "MethodologyPage",
  });
  const tSite = await getTranslations({
    locale: locale as Locale,
    namespace: "Metadata",
  });
  return pageMetadata({
    locale: locale as Locale,
    path: "/methodology",
    siteName: tSite("title"),
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

const linkClass = "underline underline-offset-4";
/** The four boxes of the calculation diagram, in order. */
const DIAGRAM_STEPS: {
  key: "energy" | "losses" | "price" | "cost";
  icon: LucideIcon;
}[] = [
  { key: "energy", icon: BatteryChargingIcon },
  { key: "losses", icon: ZapOffIcon },
  { key: "price", icon: MapPinIcon },
  { key: "cost", icon: CoinsIcon },
];

/** Rich-text tags used in the messages (<sub> in formulas). */
const sub = (chunks: ReactNode) => <sub>{chunks}</sub>;

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-4 space-y-4"
    >
      <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function MethodologyPage({
  params,
}: PageProps<"/[locale]/methodology">) {
  const { locale } = use(params);
  // The locale was already validated in app/[locale]/layout.tsx.
  setRequestLocale(locale as Locale);
  const t = useTranslations("MethodologyPage");

  // Every figure comes from the code, so the page always shows exactly
  // what the engine uses.
  const number = (value: number, decimals = 2) =>
    formatDecimal(value, locale, decimals);
  const percent = (fraction: number) => number(fraction * 100, 1);
  const price = (value: number) => formatPricePerKWh(value, locale);
  const francs = (value: number) => formatFrancs(value, locale);
  const year = String(TARIFFS_YEAR);

  const example = buildWorkedExample();
  const energy = number(example.energyKWh, 0);
  const homePrice = price(example.assumptions.prices.home);

  const assumptionRows: {
    key: AssumptionKey;
    value: string;
    editable: boolean;
  }[] = [
    {
      key: "km",
      value: t("assumptions.km.value", {
        value: number(DEFAULT_KM_PER_YEAR, 0),
      }),
      editable: true,
    },
    {
      key: "consumption",
      value: t("assumptions.consumption.value", {
        value: number(DEFAULT_CONSUMPTION_KWH_PER_100KM, 1),
      }),
      editable: true,
    },
    {
      key: "homePrice",
      value: t("assumptions.homePrice.value", { year }),
      editable: true,
    },
    {
      key: "fallback",
      value: t("assumptions.fallback.value", {
        value: price(FALLBACK_HOME_PRICE),
        exclVat: price(FALLBACK_HOME_PRICE_EXCL_VAT),
        vat: percent(VAT_RATE),
      }),
      editable: true,
    },
    {
      key: "vat",
      value: t("assumptions.vat.value", { value: percent(VAT_RATE) }),
      editable: false,
    },
    {
      key: "efficiencyAC",
      value: t("assumptions.efficiencyAC.value", {
        value: percent(AC_EFFICIENCY),
      }),
      editable: true,
    },
    {
      key: "efficiencyDC",
      value: t("assumptions.efficiencyDC.value", {
        value: percent(DC_EFFICIENCY),
      }),
      editable: true,
    },
    {
      key: "publicAC",
      value: t("assumptions.publicAC.value", {
        value: price(DEFAULT_PUBLIC_AC_PRICE),
      }),
      editable: true,
    },
    {
      key: "publicDC",
      value: t("assumptions.publicDC.value", {
        value: price(DEFAULT_PUBLIC_DC_PRICE),
      }),
      editable: true,
    },
    {
      key: "work",
      value: t("assumptions.work.value", { value: price(DEFAULT_WORK_PRICE) }),
      editable: true,
    },
    {
      key: "surcharge",
      value: t("assumptions.surcharge.value", {
        value: francs(DEFAULT_MONTHLY_SURCHARGE),
      }),
      editable: true,
    },
    {
      key: "reduction",
      value: t("assumptions.reduction.value", {
        value: percent(SMART_CHARGING_REDUCTION),
      }),
      editable: false,
    },
  ];

  return (
    <div
      // Reading comfort: text lines limited to about 68 characters; the
      // assumptions table keeps the full width.
      className="leading-relaxed sm:text-[1.0625rem] [&_li]:max-w-[68ch] [&_p]:max-w-[68ch]"
    >
      <OpenDetailsOnHash />
      <Container className="py-10 sm:py-14">
        <PageIntro title={t("title")} description={t("description")} />
      </Container>

      {/* In short, with the diagram of the calculation. */}
      <PageSection tone="tinted" className="space-y-10 [&>*]:max-w-4xl">
        <Section id="en-bref" title={t("summary.title")}>
          <p>{t("summary.p1")}</p>
          <p>{t("summary.p2")}</p>
          <p>{t("summary.p3")}</p>
        </Section>

        <figure className="space-y-4">
          <figcaption className="text-lg font-semibold">
            {t("diagram.title")}
          </figcaption>
          {/* A list, so screen readers read the steps in order; the arrows
              between the boxes are decorative. */}
          <ol className="grid gap-3 sm:grid-cols-4 sm:gap-4">
            {DIAGRAM_STEPS.map(({ key, icon }, index) => (
              <li
                key={key}
                className="relative flex gap-3 rounded-2xl border bg-card p-4 sm:flex-col"
              >
                <IconBadge icon={icon} />
                <div>
                  <p className="font-semibold">
                    <span className="sr-only">{index + 1}. </span>
                    {t(`diagram.${key}.title`)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t(`diagram.${key}.text`)}
                  </p>
                </div>
                {index < DIAGRAM_STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute -bottom-3 left-9 z-10 flex size-5 items-center justify-center rounded-full bg-primary text-[0.7rem] text-primary-foreground sm:top-1/2 sm:-right-3.5 sm:bottom-auto sm:left-auto sm:-translate-y-1/2"
                  >
                    <span className="sm:hidden">↓</span>
                    <span className="hidden sm:inline">→</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </figure>
      </PageSection>

      {/* Technical details, folded: links to #calcul, #exemple,
          #hypotheses or #donnees open the right card (OpenDetailsOnHash). */}
      <PageSection className="reveal space-y-5 [&>*]:max-w-4xl">
        <CollapsibleCard
          id="calcul"
          icon={CalculatorIcon}
          title={t("calculation.title")}
        >
          <h3 className="font-semibold">{t("calculation.inWords")}</h3>
          <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-primary">
            {(
              ["step1", "step2", "step3", "step4", "step5", "step6"] as const
            ).map((step) => (
              <li key={step}>{t(`calculation.${step}`)}</li>
            ))}
          </ol>
          <h3 className="font-semibold">{t("calculation.inFormulas")}</h3>
          <ol className="list-[parenthesized-decimal] space-y-1 rounded-md bg-muted p-4 pl-10 font-mono text-sm">
            {(["f1", "f2", "f3", "f4", "f5", "f6"] as const).map((formula) => (
              <li key={formula}>{t.rich(`calculation.${formula}`, { sub })}</li>
            ))}
          </ol>
          <p className="text-sm text-muted-foreground">
            {t.rich("calculation.legend", { sub })}
          </p>
          <h3 className="font-semibold">{t("calculation.scenariosTitle")}</h3>
          <ul className="list-disc space-y-3 pl-5 marker:text-primary">
            <li>{t("calculation.s1")}</li>
            <li>{t("calculation.s2")}</li>
            <li>
              {t("calculation.s3", {
                reduction: percent(SMART_CHARGING_REDUCTION),
              })}
            </li>
          </ul>
        </CollapsibleCard>

        <CollapsibleCard
          id="exemple"
          icon={ListOrderedIcon}
          title={t("example.title")}
        >
          <p>
            {t("example.intro", {
              km: number(example.inputs.kmPerYear, 0),
              consumption: number(example.inputs.consumptionKWhPer100km, 1),
              ac: percent(example.inputs.shares.publicAC),
              dc: percent(example.inputs.shares.publicDC),
              homePrice,
            })}
          </p>
          <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-primary">
            <li>
              {t("example.energy", {
                km: number(example.inputs.kmPerYear, 0),
                consumption: number(example.inputs.consumptionKWhPer100km, 1),
                energy,
              })}
            </li>
            {example.todaySteps.map((step) => (
              <li key={step.location}>
                {t("example.location", {
                  location: t(`locations.${step.location}`),
                  energy,
                  share: percent(step.share),
                  price: price(step.pricePerKWh),
                  efficiency: number(step.efficiency),
                  cost: francs(step.cost),
                })}
              </li>
            ))}
            <li>
              {t("example.today", {
                costs: example.todaySteps
                  .map((s) => francs(s.cost))
                  .join(" + "),
                total: francs(example.todayAnnualCost),
                per100km: formatTwoDecimals(example.todayCostPer100km, locale),
              })}
            </li>
            <li>
              {t("example.home", {
                homeShare: percent(example.homeShare),
                energy,
                homePrice,
                efficiency: number(example.assumptions.efficiencies.ac),
                cost: francs(example.homeAnnualCost),
                per100km: formatTwoDecimals(example.homeCostPer100km, locale),
              })}
            </li>
            <li>
              {t("example.savings", {
                today: francs(example.todayAnnualCost),
                home: francs(example.homeAnnualCost),
                savings: francs(example.savings),
              })}
            </li>
          </ol>
          <p className="text-sm text-muted-foreground">
            {t("example.rounding")}
          </p>
        </CollapsibleCard>

        <CollapsibleCard
          id="hypotheses"
          icon={SlidersHorizontalIcon}
          title={t("assumptions.title")}
        >
          <p>{t("assumptions.intro")}</p>
          {/* Scrolls inside its box if needed: the page itself never overflows. */}
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">{t("assumptions.title")}</caption>
              <thead className="bg-muted">
                <tr>
                  <th scope="col" className="p-3">
                    {t("assumptions.colParameter")}
                  </th>
                  <th scope="col" className="p-3">
                    {t("assumptions.colValue")}
                  </th>
                  <th scope="col" className="p-3">
                    {t("assumptions.colSource")}
                  </th>
                  <th scope="col" className="p-3">
                    {t("assumptions.colWhy")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {assumptionRows.map((row) => (
                  <tr key={row.key} className="border-t align-top">
                    <th scope="row" className="p-3 font-medium">
                      {t(`assumptions.${row.key}.name`)}
                    </th>
                    <td className="p-3">
                      {row.value}
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {row.editable
                          ? t("assumptions.editable")
                          : t("assumptions.fixed")}
                      </span>
                    </td>
                    <td className="p-3">
                      {t(`assumptions.${row.key}.source`, { year })}
                    </td>
                    <td className="p-3">{t(`assumptions.${row.key}.why`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CollapsibleCard>

        <CollapsibleCard
          id="donnees"
          icon={DatabaseIcon}
          title={t("data.title")}
        >
          <p>{t("data.elcom", { year })}</p>
          <p>{t("data.vat", { vat: percent(VAT_RATE) })}</p>
          <p>{t("data.fixedCosts")}</p>
          <p>
            {t("data.fallback", {
              year,
              exclVat: price(FALLBACK_HOME_PRICE_EXCL_VAT),
              value: price(FALLBACK_HOME_PRICE),
            })}
          </p>
          <p>
            {t("data.answers", {
              never: percent(WORK_SHARES.never),
              sometimes: percent(WORK_SHARES.sometimes),
              often: percent(WORK_SHARES.often),
            })}
          </p>
        </CollapsibleCard>
      </PageSection>

      <PageSection tone="tinted" className="reveal [&>*]:max-w-4xl">
        <Section id="limites" title={t("limits.title")}>
          <ul className="list-disc space-y-3 pl-5 marker:text-primary">
            {(
              [
                "longTrips",
                "offPeak",
                "chargerCost",
                "smartRange",
                "consumption",
                "median",
                "siselen",
                "mergers",
              ] as const
            ).map((key) => (
              <li key={key}>{t(`limits.${key}`, { year })}</li>
            ))}
          </ul>
        </Section>
      </PageSection>

      <PageSection className="reveal space-y-12 [&>*]:max-w-4xl">
        <Section id="sources" title={t("sources.title")}>
          <p>{t("sources.intro")}</p>
          <ul className="list-disc space-y-2 pl-5 text-sm">
            {sources(locale).map((source) => (
              <li key={source.href}>
                <a href={source.href} className={linkClass} rel="noreferrer">
                  {t(`sources.${source.labelKey}`, { year })}
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="transparence" title={t("transparency.title")}>
          <p>
            {t.rich("transparency.openCode", {
              link: (chunks: ReactNode) => (
                <a href={REPOSITORY_URL} className={linkClass} rel="noreferrer">
                  {chunks}
                </a>
              ),
            })}
          </p>
          <p>
            {t.rich("transparency.reportError", {
              link: (chunks: ReactNode) => (
                <a
                  href={REPORT_ERROR_URL}
                  className={linkClass}
                  rel="noreferrer"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          <p>{t("transparency.analytics")}</p>
          <p>{t("transparency.languageCookie")}</p>
        </Section>

        <p className="text-sm text-muted-foreground">
          {t("updatedAt", {
            date: new Intl.DateTimeFormat(`${locale}-CH`, {
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(METHODOLOGY_UPDATED_AT),
          })}
        </p>
      </PageSection>
    </div>
  );
}
