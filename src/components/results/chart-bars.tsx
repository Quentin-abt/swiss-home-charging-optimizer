"use client";

import { useLocale } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { formatFrancs } from "@/lib/format/display";

import type { ScenarioTone } from "./results-chart";

/** Bar colors (design tokens in globals.css). */
const TONE_FILL: Record<ScenarioTone, string> = {
  today: "var(--chart-today)",
  home: "var(--chart-home)",
  smart: "var(--chart-smart)",
};

export interface BarDatum {
  name: string;
  tone: ScenarioTone;
  cost: number;
  range: number;
}

/**
 * The Recharts bars, loaded separately (see results-chart.tsx). The chart is
 * hidden from screen readers, so its keyboard layer is turned off: the same
 * figures are available in a table.
 */
export function ChartBars({ data }: { data: BarDatum[] }) {
  const language = useLocale();
  const hasRange = data.some((d) => d.range > 0);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        accessibilityLayer={false}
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
  );
}
