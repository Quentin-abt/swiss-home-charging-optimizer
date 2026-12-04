"use client";

import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { formatFrancs, formatTwoDecimals } from "@/lib/format/display";

/** Which scenario a bar shows; decides its color. */
export type ScenarioTone = "today" | "home" | "smart";

/** One bar: a cost, or a range (min..max) for an estimate. */
export interface ChartScenario {
  name: string;
  tone: ScenarioTone;
  annualCost: { min: number; max: number };
  costPer100km: { min: number; max: number };
}

/**
 * Recharts is the heaviest part of the page (about 110 KB compressed). It is
 * only loaded when the chart enters the screen, in a box of fixed height:
 * the figures appear first, the first load stays light on mobile (where the
 * chart is below the cards), and nothing moves when the bars appear.
 */
const ChartBars = dynamic(
  () => import("./chart-bars").then((module) => module.ChartBars),
  { ssr: false },
);

/**
 * Bar chart of the annual cost of each scenario: grey for today, accent for
 * the home charger, light accent for smart charging. An estimated range is a
 * solid bar up to the minimum plus an amber segment up to the maximum,
 * separated by a white line so it does not rely on color alone. The SVG is
 * hidden from screen readers; the same figures are in a table they can read.
 */
export function ResultsChart({ scenarios }: { scenarios: ChartScenario[] }) {
  const t = useTranslations("Results.chart");
  const language = useLocale();
  const hasRange = scenarios.some((s) => s.annualCost.max > s.annualCost.min);

  const boxRef = useRef<HTMLDivElement>(null);
  const [isNearScreen, setIsNearScreen] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearScreen(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px" },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const data = scenarios.map((s) => ({
    name: s.name,
    tone: s.tone,
    cost: s.annualCost.min,
    range: s.annualCost.max - s.annualCost.min,
  }));

  const range = (
    value: { min: number; max: number },
    format: (n: number) => string,
  ) =>
    value.max > value.min
      ? `${format(value.min)} – ${format(value.max)}`
      : format(value.min);

  return (
    <figure className="space-y-3">
      <figcaption className="text-lg font-semibold">{t("title")}</figcaption>
      <div ref={boxRef} aria-hidden className="h-64 w-full sm:h-72">
        {isNearScreen && <ChartBars data={data} />}
      </div>
      {hasRange && (
        <p
          aria-hidden
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <span className="inline-block size-3 rounded-sm bg-chart-range" />
          {t("estimatedRange")}
        </p>
      )}
      {/* sr-only on the wrapper, not the table: a table ignores the 1 px
          width and, with long (German) labels, widened the page. */}
      <div className="sr-only">
        <table>
          <caption>{t("title")}</caption>
          <thead>
            <tr>
              <th scope="col">{t("tableScenario")}</th>
              <th scope="col">{t("tablePerYear")}</th>
              <th scope="col">{t("tablePer100km")}</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s) => (
              <tr key={s.name}>
                <th scope="row">{s.name}</th>
                <td>{range(s.annualCost, (n) => formatFrancs(n, language))}</td>
                <td>
                  {range(s.costPer100km, (n) => formatTwoDecimals(n, language))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
