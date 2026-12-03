"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { formatFrancs, formatTwoDecimals } from "@/lib/format/display";

/** One bar: a cost, or a range (min..max) for an estimate. */
export interface ChartScenario {
  name: string;
  annualCost: { min: number; max: number };
  costPer100km: { min: number; max: number };
}

/**
 * Bar chart of the annual cost of each scenario. A range is drawn as a solid
 * bar up to the minimum plus a light segment up to the maximum ("estimated
 * range"). The SVG is hidden from screen readers; the same figures are given
 * in a table that only screen readers see.
 */
export function ResultsChart({ scenarios }: { scenarios: ChartScenario[] }) {
  const t = useTranslations("Results.chart");
  const language = useLocale();
  const hasRange = scenarios.some((s) => s.annualCost.max > s.annualCost.min);

  const data = scenarios.map((s) => ({
    name: s.name,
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
    <figure className="space-y-2">
      <figcaption className="font-medium">{t("title")}</figcaption>
      <div aria-hidden className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="name"
              tickLine={false}
              // Show every label, wrapped on two lines on small screens.
              interval={0}
              tick={{ fontSize: 12, width: 80 }}
              height={40}
            />
            <YAxis
              tickLine={false}
              tickFormatter={(value: number) => formatFrancs(value, language)}
              width={56}
            />
            <Bar
              dataKey="cost"
              name={t("cost")}
              stackId="cost"
              fill="var(--primary)"
              isAnimationActive={false}
            />
            {hasRange && (
              <Bar
                dataKey="range"
                name={t("estimatedRange")}
                stackId="cost"
                // Light theme color, so the legend swatch matches the bar.
                fill="var(--chart-range)"
                isAnimationActive={false}
              />
            )}
            {hasRange && (
              <Legend
                // Legend text in the normal text color (Recharts uses the bar
                // color by default, too pale for the light segment).
                formatter={(value: string) => (
                  <span className="text-foreground">{value}</span>
                )}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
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
