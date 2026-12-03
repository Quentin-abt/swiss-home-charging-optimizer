"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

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

/** Bar colors (design tokens in globals.css). */
const TONE_FILL: Record<ScenarioTone, string> = {
  today: "var(--chart-today)",
  home: "var(--chart-home)",
  smart: "var(--chart-smart)",
};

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
      <div aria-hidden className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={{ stroke: "var(--input)" }}
              // Show every label, wrapped on two lines on small screens.
              interval={0}
              tick={{ fontSize: 13, width: 80, fill: "var(--foreground)" }}
              height={44}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 13, fill: "var(--muted-foreground)" }}
              tickFormatter={(value: number) => formatFrancs(value, language)}
              width={56}
            />
            <Bar
              dataKey="cost"
              stackId="cost"
              isAnimationActive={false}
              radius={hasRange ? 0 : [4, 4, 0, 0]}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={TONE_FILL[d.tone]} />
              ))}
            </Bar>
            {hasRange && (
              <Bar
                dataKey="range"
                stackId="cost"
                fill="var(--chart-range)"
                stroke="var(--background)"
                strokeWidth={2}
                isAnimationActive={false}
                radius={[4, 4, 0, 0]}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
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
      <table className="sr-only">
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
    </figure>
  );
}
