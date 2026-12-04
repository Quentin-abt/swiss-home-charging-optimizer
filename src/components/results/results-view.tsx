"use client";

import {
  ArrowRightIcon,
  BadgeCheckIcon,
  EyeOffIcon,
  InfoIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { TARIFFS_YEAR } from "@/lib/data/tariffs";
import { calculate } from "@/lib/engine/calculate";
import type { EngineResult, ScenarioResult } from "@/lib/engine/types";
import { EngineValidationError } from "@/lib/engine/validation";
import { fieldLabelKey } from "@/lib/form/fields";
import { toRightsQuery } from "@/lib/form/rights-params";
import { fromSearchParams, type SimulationParams } from "@/lib/form/url-params";
import {
  formatFrancs,
  formatPricePerKWh,
  formatTwoDecimals,
  positiveAfterRounding,
  roundToTen,
} from "@/lib/format/display";

import { type ChartScenario, ResultsChart } from "./results-chart";
import { useCountUp } from "./use-count-up";

/** Top border color of each scenario card, matching the chart colors. */
const TONE_BORDER: Record<ChartScenario["tone"], string> = {
  today: "border-t-chart-today",
  home: "border-t-chart-home",
  smart: "border-t-chart-smart",
};

/** Keys of the "Fields" message namespace. */
type FieldLabelKey = Parameters<
  ReturnType<typeof useTranslations<"Fields">>
>[0];

/**
 * Results page content. Everything comes from the URL query parameters, and
 * the engine runs in the browser (ADR 0004, ADR 0009).
 */
export function ResultsView() {
  const t = useTranslations("Results");
  const tValidation = useTranslations("Validation");
  const tFields = useTranslations("Fields");
  const tSimulator = useTranslations("Simulator");
  const parsed = fromSearchParams(useSearchParams());

  const toSimulator = (
    <Link href="/simulator" className={cn(buttonVariants(), "mt-4")}>
      {t("toSimulator")}
    </Link>
  );

  if (!parsed.ok) {
    return (
      <div className="mt-6">
        <p>{t("invalidLink")}</p>
        {toSimulator}
      </div>
    );
  }

  let result: EngineResult;
  try {
    result = calculate(parsed.params.inputs, parsed.params.assumptions);
  } catch (error) {
    if (!(error instanceof EngineValidationError)) throw error;
    return (
      <div className="mt-6">
        <p>{t("invalidValues")}</p>
        <ul className="mt-2 list-disc pl-5">
          {error.issues.map((issue) => (
            <li key={`${issue.field}-${issue.code}`}>
              {tSimulator("errorItem", {
                field: tFields(fieldLabelKey(issue.field) as FieldLabelKey),
                message: tValidation(issue.code),
              })}
            </li>
          ))}
        </ul>
        {toSimulator}
      </div>
    );
  }

  return <Results params={parsed.params} result={result} />;
}

const HEADLINE_CLASS =
  "max-w-3xl text-2xl leading-snug font-semibold tracking-tight text-balance sm:text-4xl sm:leading-tight";

/**
 * The savings sentence, with the amount counting up in under a second.
 * The animated copy is hidden from screen readers, which read the same
 * sentence with the final amount.
 */
function SavingsHeadline({ savings }: { savings: number }) {
  const t = useTranslations("Results");
  const language = useLocale();
  const shown = useCountUp(savings, roundToTen);
  const sentence = (amount: number) =>
    t.rich("headline.savings", {
      amount: formatFrancs(amount, language),
      highlight: (chunks: ReactNode) => (
        <span className="whitespace-nowrap text-primary tabular-nums">
          {chunks}
        </span>
      ),
    });

  return (
    // The invisible final sentence and the animated one share one grid
    // cell: the block keeps its final size, so nothing below moves.
    <p className={cn("grid", HEADLINE_CLASS)}>
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {sentence(savings)}
      </span>
      <span aria-hidden className="col-start-1 row-start-1">
        {sentence(shown)}
      </span>
      <span className="sr-only">{sentence(savings)}</span>
    </p>
  );
}

function Results({
  params,
  result,
}: {
  params: SimulationParams;
  result: EngineResult;
}) {
  const t = useTranslations("Results");
  const language = useLocale();
  const francs = (value: number) => formatFrancs(value, language);
  const twoDecimals = (value: number) => formatTwoDecimals(value, language);

  const { currentSituation, homeChargerStandard, homeChargerSmart } = result;
  const { homePrice, inputs, assumptions } = params;

  // 1. Main sentence, based on S2, rounded to the nearest 10 CHF.
  const savings = positiveAfterRounding(
    homeChargerStandard.savings,
    roundToTen,
  );
  // 4. Negotiation limit (kept private: never passed to the letter).
  const maxSurcharge = positiveAfterRounding(
    result.maxWorthwhileSurcharge,
    Math.round,
  );

  const surchargeNote =
    inputs.monthlySurcharge > 0
      ? t("card.surchargeIncluded", {
          amount: francs(12 * inputs.monthlySurcharge),
        })
      : undefined;

  const single = (s: ScenarioResult) => ({
    annualCost: { min: s.annualCost, max: s.annualCost },
    costPer100km: { min: s.costPer100km, max: s.costPer100km },
  });
  const smart =
    homeChargerSmart.kind === "exact"
      ? single(homeChargerSmart.result)
      : {
          annualCost: homeChargerSmart.range.annualCost,
          costPer100km: homeChargerSmart.range.costPer100km,
        };

  const scenarios: (ChartScenario & { notes: string[] })[] = [
    {
      name: t("scenarios.today"),
      tone: "today",
      ...single(currentSituation),
      notes: [],
    },
    {
      name: t("scenarios.homeCharger"),
      tone: "home",
      ...single(homeChargerStandard),
      notes: surchargeNote ? [surchargeNote] : [],
    },
    {
      name: t("scenarios.smartCharger"),
      tone: "smart",
      ...smart,
      notes: [
        homeChargerSmart.kind === "exact" &&
        inputs.smartChargingPrice !== undefined
          ? t("card.smartPrice", {
              price: formatPricePerKWh(inputs.smartChargingPrice, language),
            })
          : t("card.estimate"),
        ...(surchargeNote ? [surchargeNote] : []),
      ],
    },
  ];

  const homePriceText = formatPricePerKWh(assumptions.prices.home, language);

  const isRange = (s: ChartScenario) => s.annualCost.max > s.annualCost.min;

  return (
    <div className="mt-8 space-y-10">
      <div className="space-y-4">
        {/* The main figure: the clearest number on the page. */}
        {savings !== null ? (
          <SavingsHeadline savings={savings} />
        ) : (
          <p className={HEADLINE_CLASS}>{t("headline.noSavings")}</p>
        )}
        {homePrice.source === "fallback" && (
          <p className="flex max-w-3xl gap-2 rounded-lg border border-estimate-border bg-estimate p-3 text-sm text-estimate-foreground">
            <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            {t("fallbackNotice")}
          </p>
        )}
      </div>

      <ul className="grid gap-4 sm:grid-cols-3">
        {scenarios.map((s) => (
          <li key={s.name}>
            <Card
              className={cn(
                "h-full gap-3 border-t-4 py-5",
                TONE_BORDER[s.tone],
                // Highlighted only when the home charger saves money.
                s.tone === "home" &&
                  savings !== null &&
                  "border-primary bg-accent",
              )}
            >
              <CardHeader className="px-5">
                <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold">{s.name}</h2>
                  {s.tone === "home" && savings !== null && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                      <BadgeCheckIcon aria-hidden className="size-3.5" />
                      {t("card.recommended")}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 px-5">
                <p className="text-3xl font-bold tracking-tight tabular-nums">
                  {isRange(s)
                    ? t("card.perYearRange", {
                        min: francs(s.annualCost.min),
                        max: francs(s.annualCost.max),
                      })
                    : t("card.perYear", { amount: francs(s.annualCost.min) })}
                </p>
                <p className="text-muted-foreground tabular-nums">
                  {isRange(s)
                    ? t("card.per100kmRange", {
                        min: twoDecimals(s.costPer100km.min),
                        max: twoDecimals(s.costPer100km.max),
                      })
                    : t("card.per100km", {
                        amount: twoDecimals(s.costPer100km.min),
                      })}
                </p>
                {isRange(s) && (
                  <p className="inline-block rounded-full border border-estimate-border bg-estimate px-2.5 py-0.5 text-xs font-medium text-estimate-foreground">
                    {t("card.estimateBadge")}
                  </p>
                )}
                {s.notes.map((note) => (
                  <p key={note} className="pt-1 text-sm text-muted-foreground">
                    {note}
                  </p>
                ))}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      <ResultsChart scenarios={scenarios} />

      <section
        aria-labelledby="limit-title"
        className="max-w-3xl rounded-xl border-2 border-foreground/80 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="limit-title" className="text-lg font-semibold">
            {t("negotiationLimit.title")}
          </h2>
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <EyeOffIcon aria-hidden className="size-4" />
            {t("negotiationLimit.private")}
          </span>
        </div>
        <p className="mt-3 text-lg leading-relaxed">
          {maxSurcharge !== null
            ? t("negotiationLimit.positive", { amount: francs(maxSurcharge) })
            : t("negotiationLimit.noSavings")}
        </p>
      </section>

      <Link
        href={{
          pathname: "/my-rights",
          // Prefills the letter; the negotiation limit is not passed.
          query: toRightsQuery({
            municipality: homePrice.municipality,
            annualSavings: savings ?? undefined,
          }),
        }}
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-12 w-full px-6 text-base sm:w-auto",
        )}
      >
        {t("toMyRights")}
        <ArrowRightIcon aria-hidden />
      </Link>

      <p className="max-w-3xl border-t pt-6 text-sm leading-relaxed text-muted-foreground">
        {homePrice.source === "user"
          ? t("transparency.user", { price: homePriceText })
          : homePrice.source === "fallback"
            ? t("transparency.fallback", {
                price: homePriceText,
                year: TARIFFS_YEAR,
              })
            : t("transparency.elcom", {
                municipality: homePrice.municipality ?? "",
                operator: homePrice.operator ?? "",
                price: homePriceText,
                year: TARIFFS_YEAR,
              })}{" "}
        <Link
          href={{ pathname: "/methodology", hash: "donnees" }}
          className="underline underline-offset-4"
        >
          {t("transparency.methodology")}
        </Link>
      </p>
    </div>
  );
}
