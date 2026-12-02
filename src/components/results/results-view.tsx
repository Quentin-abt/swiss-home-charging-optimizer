"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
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
    <Link href="/simulator" className={buttonVariants({ className: "mt-4" })}>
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
      ...single(currentSituation),
      notes: [],
    },
    {
      name: t("scenarios.homeCharger"),
      ...single(homeChargerStandard),
      notes: surchargeNote ? [surchargeNote] : [],
    },
    {
      name: t("scenarios.smartCharger"),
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

  return (
    <div className="mt-6 space-y-8">
      <div className="space-y-2">
        <p className="text-xl font-semibold">
          {savings !== null
            ? t("headline.savings", { amount: francs(savings) })
            : t("headline.noSavings")}
        </p>
        {homePrice.source === "fallback" && (
          <p className="text-sm text-muted-foreground">{t("fallbackNotice")}</p>
        )}
      </div>

      <ul className="grid gap-4 sm:grid-cols-3">
        {scenarios.map((s) => (
          <li key={s.name}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>
                  <h2>{s.name}</h2>
                </CardTitle>
                <CardDescription>
                  {s.annualCost.max > s.annualCost.min
                    ? t("card.per100kmRange", {
                        min: twoDecimals(s.costPer100km.min),
                        max: twoDecimals(s.costPer100km.max),
                      })
                    : t("card.per100km", {
                        amount: twoDecimals(s.costPer100km.min),
                      })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-2xl font-bold">
                  {s.annualCost.max > s.annualCost.min
                    ? t("card.perYearRange", {
                        min: francs(s.annualCost.min),
                        max: francs(s.annualCost.max),
                      })
                    : t("card.perYear", { amount: francs(s.annualCost.min) })}
                </p>
                {s.notes.map((note) => (
                  <p key={note} className="text-sm text-muted-foreground">
                    {note}
                  </p>
                ))}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      <ResultsChart scenarios={scenarios} />

      <section aria-labelledby="limit-title" className="rounded-md border p-4">
        <h2 id="limit-title" className="font-semibold">
          {t("negotiationLimit.title")}
        </h2>
        <p className="mt-2">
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
        className={buttonVariants({ size: "lg" })}
      >
        {t("toMyRights")}
      </Link>

      <p className="text-sm text-muted-foreground">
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
